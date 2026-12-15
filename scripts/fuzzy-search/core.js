/* eslint-disable max-classes-per-file, no-continue */

import getStopWords from './stop-words.js';
import createTokenizer from './tokenizer.js';
import createSimdEngine, { CHUNK_TERMS, MAX_TERM_LENGTH } from './simd.js';

/**
 * Calculate restricted Damerau-Levenshtein distance (adjacent transpositions
 * count as one edit). Distances above maxDistance are capped at maxDistance + 1.
 * @param {string} first First token
 * @param {string} second Second token
 * @param {number} maxDistance Maximum useful distance
 * @returns {number} Edit distance, capped above maxDistance
 */
function damerauLevenshtein(first, second, maxDistance = Infinity) {
  if (Math.abs(first.length - second.length) > maxDistance) {
    return maxDistance + 1;
  }

  const cap = maxDistance + 1;
  let previousPrevious = Array(second.length + 1).fill(cap);
  let previous = Array(second.length + 1).fill(cap);
  for (let j = 0; j <= second.length && j <= maxDistance; j += 1) {
    previous[j] = j;
  }

  for (let i = 1; i <= first.length; i += 1) {
    const current = Array(second.length + 1).fill(cap);
    if (i <= maxDistance) {
      current[0] = i;
    }
    const start = Math.max(1, i - maxDistance);
    const end = Math.min(second.length, i + maxDistance);
    let rowMin = current[0];

    for (let j = start; j <= end; j += 1) {
      const substitutionCost = first[i - 1] === second[j - 1] ? 0 : 1;
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + substitutionCost,
      );

      if (
        i > 1
        && j > 1
        && first[i - 1] === second[j - 2]
        && first[i - 2] === second[j - 1]
      ) {
        current[j] = Math.min(current[j], previousPrevious[j - 2] + 1);
      }
      rowMin = Math.min(rowMin, current[j]);
    }

    if (rowMin > maxDistance) {
      return cap;
    }
    previousPrevious = previous;
    previous = current;
  }

  return Math.min(previous[second.length], cap);
}

/* Reused synchronous scratch for the scalar fuzzy pre-pass below. Search is
 * synchronous, so this module-level scratch cannot interleave across calls.
 * Sized for query tokens up to MAX_TERM_LENGTH - 2 code units, which keeps
 * every candidate length (and distinct-character count) within the buffers. */
const bagQueryHist = new Uint8Array(256);
const bagQueryTouched = new Uint16Array(MAX_TERM_LENGTH);
const bagTermHist = new Uint8Array(256);
const bagTermTouched = new Uint16Array(MAX_TERM_LENGTH);

/**
 * Lower-bound check for the scalar fuzzy pre-pass: bag (character-multiset)
 * distance between two strings is at most twice their edit distance, so a
 * term whose bag difference exceeds 2 * maxDistance cannot be within
 * maxDistance edits and skips the dynamic program. Only code units below 256
 * are counted; ignoring the rest weakens the bound but never invalidates it.
 * The caller must have built the query histogram before calling.
 * @param {string} term Candidate token to test
 * @param {number} bound Twice the edit threshold
 * @param {number} queryCount Distinct query code units below 256
 * @returns {boolean} Whether the term could still match
 */
function bagWithin(term, bound, queryCount) {
  let touchedCount = 0;
  let excess = 0;
  for (let j = 0; j < term.length; j += 1) {
    const c = term.charCodeAt(j);
    if (c < 256) {
      if (bagTermHist[c] >= bagQueryHist[c]) excess += 1;
      if (bagTermHist[c] === 0) {
        bagTermTouched[touchedCount] = c;
        touchedCount += 1;
      }
      bagTermHist[c] += 1;
    }
    if (excess > bound) break;
  }
  let within = excess <= bound;
  if (within) {
    for (let q = 0; q < queryCount; q += 1) {
      const c = bagQueryTouched[q];
      if (bagTermHist[c] < bagQueryHist[c]) excess += bagQueryHist[c] - bagTermHist[c];
      if (excess > bound) {
        within = false;
        break;
      }
    }
  }
  for (let k = 0; k < touchedCount; k += 1) bagTermHist[bagTermTouched[k]] = 0;
  return within;
}

/**
 * @typedef {object} Token
 * @property {string} text Original form of the token
 * @property {string} normalized Normalized form of the token
 *
 * @typedef {object} Term
 * @property {string} normalized Normalized indexed token
 * @property {number} documentFrequency Number of documents containing the term
 * @property {number[]} postings Flat document-index/token-index/frequency triples
 *
 * @typedef {object} Field
 * @property {string} name Field name
 * @property {number} [weight] Field weight
 * @property {(document: object) => string} [get] Optional field value selector
 *
 * @typedef {object} IndexConfig
 * @property {Array<Field>} fields List of fields to index
 * @property {string} locale Content locale for the index
 * @property {string[]} skipFields List of fields to skip
 * @property {string} [endpoint] Optional endpoint for fetching search data
 * @property {Set<string>} [stopWords] Preloaded normalized stop words
 * @property {'auto'|'scalar'|'simd'} [acceleration] Fuzzy-distance backend selection
 *
 * @typedef {object} FieldMatch
 * @property {Field} field
 * @property {Token} query Original query token
 * @property {'exact'|'prefix'|'fuzzy'} type Match type
 * @property {number} quality Match quality score
 * @property {number} score Weighted score
 * @property {number} tokenIndex Index of the token within the document
 *
 * @typedef {Omit<FieldMatch, 'quality' | 'tokenIndex'>} ResultMatch
 *
 * @typedef {object} Candidate
 * @property {'exact'|'prefix'|'fuzzy'} type Match type
 * @property {number} quality Match quality score
 * @property {Token} query Original query token for the candidate match
 * @property {Term} term The indexed token that matches the query token
 *
 * @typedef {object} SearchResult
 * @property {object} document The original document object
 * @property {number} documentIndex Document index
 * @property {number} score Weighted score for the document
 * @property {number} matchedCount Number of query tokens matched by the document
 * @property {Array<ResultMatch>} matches Field matches for the document
 *
 * @callback TokenVisitor
 * @param {string} text
 * @param {string} normalized
 * @returns {void}
 *
 * @typedef {object} Tokenizer
 * @property {(value: string) => Array<Token>} tokenize
 * @property {(value: string, callback: TokenVisitor) => void} forEachToken
 */

/** Pending terms per field that trigger a merge into the sorted lookup array. */
const PENDING_MERGE_THRESHOLD = 512;

class FieldIndex {
  /**
   * @type {Map<string, Term>}
   */
  #terms = new Map();

  /**
   * @type {Map<number, Array<Term>>}
   */
  #lengths = new Map();

  /** Terms sorted by normalized form for O(log n) prefix lookup; merged in batches. */
  #sortedTerms = [];

  /** Terms appended since the last merge, in insertion order. */
  #pendingTerms = [];

  /** Insertion position per term, preserving original #terms iteration order for hits. */
  #termSeq = new Map();

  #nextSeq = 0;

  #documentLengths = [];

  #totalDocumentLength = 0;

  /**
   * @type {Tokenizer}
   */
  #tokenize;

  #get;

  /**
   *
   * @param {Field} field Field definition object containing name and optional weight
   * @param {Tokenizer} tokenizer the tokenizer instance for tokenization
   */
  constructor({ name, weight = 1, get }, tokenizer) {
    this.name = name;
    this.weight = weight;
    this.#tokenize = tokenizer;
    this.#get = get;
  }

  /**
   * Keep the best token match for a document within one query token and field.
   * @param {Map<number, FieldMatch>} fieldMatches Document matches
   * @param {Candidate} candidate
   * @param {number} documentIndex Document index
   * @param {number} tokenIndex Token position within the field
   * @param {number} termFrequency Term occurrences in the document field
   * @param {number} inverseDocumentFrequency Per-term IDF cached for this query
   * @param {number} averageDocumentLength Corpus average document length for this query
   */
  #addFieldMatch(
    fieldMatches,
    candidate,
    documentIndex,
    tokenIndex,
    termFrequency,
    inverseDocumentFrequency,
    averageDocumentLength,
  ) {
    const documentLength = this.#documentLengths[documentIndex];
    const k1 = 1.2;
    const b = 0.75;
    const lengthNormalization = 1 - b + (b * (documentLength / averageDocumentLength));
    const normalizedFrequency = (termFrequency * (k1 + 1))
      / (termFrequency + (k1 * lengthNormalization));
    const score = inverseDocumentFrequency
      * normalizedFrequency
      * (candidate.quality / 100)
      * this.weight;
    const current = fieldMatches.get(documentIndex);
    if (
      !current
      || score > current.score
      || (score === current.score && tokenIndex < current.tokenIndex)
    ) {
      fieldMatches.set(documentIndex, {
        ...candidate,
        field: {
          name: this.name,
          weight: this.weight,
        },
        tokenIndex,
        score,
      });
    }
  }

  /**
  * Add one document's tokens to this field index
  * @param {object} document Search document
  * @param {number} documentIndex Index of the document being appended
  */
  addDocument(document, documentIndex, simd) {
    let tokenIndex = 0;
    const value = this.#get ? this.#get(document) : document[this.name];
    this.#tokenize.forEachToken(value, (_text, normalized) => {
      let term = this.#terms.get(normalized);
      if (!term) {
        term = { normalized, documentFrequency: 0, postings: [] };
        this.#terms.set(normalized, term);
        const { length } = term.normalized;
        if (!this.#lengths.has(length)) this.#lengths.set(length, []);
        const bucket = this.#lengths.get(length);
        bucket.push(term);
        if (simd) simd.append(bucket, normalized);
        this.#termSeq.set(term, this.#nextSeq);
        this.#nextSeq += 1;
        this.#pendingTerms.push(term);
        if (this.#pendingTerms.length >= PENDING_MERGE_THRESHOLD) this.#mergePendingTerms();
      }

      const lastPosting = term.postings.length - 3;
      if (lastPosting >= 0 && term.postings[lastPosting] === documentIndex) {
        term.postings[lastPosting + 2] += 1;
      } else {
        term.documentFrequency += 1;
        term.postings.push(documentIndex, tokenIndex, 1);
      }
      tokenIndex += 1;
    });
    this.#documentLengths[documentIndex] = tokenIndex;
    this.#totalDocumentLength += tokenIndex;
  }

  /**
   * Merge pending terms into the sorted lookup array in batches.
   * @returns {void}
   */
  #mergePendingTerms() {
    const pending = this.#pendingTerms.sort((first, second) => (
      first.normalized < second.normalized ? -1 : 1
    ));
    const merged = [];
    let i = 0;
    let j = 0;
    while (i < this.#sortedTerms.length && j < pending.length) {
      if (this.#sortedTerms[i].normalized < pending[j].normalized) {
        merged.push(this.#sortedTerms[i]);
        i += 1;
      } else {
        merged.push(pending[j]);
        j += 1;
      }
    }
    while (i < this.#sortedTerms.length) {
      merged.push(this.#sortedTerms[i]);
      i += 1;
    }
    while (j < pending.length) {
      merged.push(pending[j]);
      j += 1;
    }
    this.#sortedTerms = merged;
    this.#pendingTerms = [];
  }

  /**
   * Collect exact and prefix matches in original term insertion order.
   * @param {string} normalized Normalized query token
   * @param {Array<Term>} hits Receives matching terms in insertion order
   * @returns {void}
   */
  #collectDirectHits(normalized, hits) {
    const exactTerm = this.#terms.get(normalized);
    if (exactTerm) hits.push(exactTerm);
    if (normalized.length <= 2) return;
    const sorted = this.#sortedTerms;
    let low = 0;
    let high = sorted.length;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (sorted[middle].normalized < normalized) low = middle + 1;
      else high = middle;
    }
    for (let i = low; i < sorted.length; i += 1) {
      const term = sorted[i];
      if (!term.normalized.startsWith(normalized)) break;
      if (term !== exactTerm) hits.push(term);
    }
    for (let i = 0; i < this.#pendingTerms.length; i += 1) {
      const term = this.#pendingTerms[i];
      if (term.normalized.startsWith(normalized) && term !== exactTerm) hits.push(term);
    }
    hits.sort((first, second) => this.#termSeq.get(first) - this.#termSeq.get(second));
  }

  /**
   * Record one fuzzy term's postings when the document is not already matched.
   * @param {Map<number, FieldMatch>} fieldMatches Document matches
   * @param {Token} query Prepared query token
   * @param {Term} term Fuzzy-matched indexed term
   * @param {number} distance Edit distance within maxDistance
   * @param {(term: Term) => number} idfOf Per-query IDF cache accessor
   * @param {number} averageDocumentLength Corpus average document length for this query
   * @returns {void}
   */
  #addFuzzyMatch(fieldMatches, query, term, distance, idfOf, averageDocumentLength) {
    const fuzzyMatch = {
      query, term, type: 'fuzzy', quality: 50 - (distance * 10),
    };
    const inverseDocumentFrequency = idfOf(term);
    for (let i = 0; i < term.postings.length; i += 3) {
      const documentIndex = term.postings[i];
      // Fuzzy matching is a per-document fallback after all direct matches.
      if (!fieldMatches.has(documentIndex)) {
        this.#addFieldMatch(
          fieldMatches,
          fuzzyMatch,
          documentIndex,
          term.postings[i + 1],
          term.postings[i + 2],
          inverseDocumentFrequency,
          averageDocumentLength,
        );
      }
    }
  }

  /**
   * Find direct and fuzzy postings for one query token in a field.
   * @param {Token} query Prepared query token
   * @returns {Map<number, FieldMatch>} Best match by document index
   */
  findMatches(query, simd) {
    const { normalized } = query;
    /**
     * @type {Map<number, FieldMatch>}
     */
    const fieldMatches = new Map();
    /**
     * @type {Set<string>}
     */
    const directTerms = new Set();
    const documentCount = this.#documentLengths.length;
    const averageDocumentLength = this.#totalDocumentLength / documentCount || 1;
    /**
     * IDF depends on the document count and term frequency, both stable within
     * one query; caching per term avoids recomputing it for every posting.
     * @type {Map<Term, number>}
     */
    const idfCache = new Map();
    const idfOf = (term) => {
      let idf = idfCache.get(term);
      if (idf === undefined) {
        idf = Math.log1p(
          (documentCount - term.documentFrequency + 0.5) / (term.documentFrequency + 0.5),
        );
        idfCache.set(term, idf);
      }
      return idf;
    };

    const hits = [];
    this.#collectDirectHits(normalized, hits);
    for (let h = 0; h < hits.length; h += 1) {
      const term = hits[h];
      const match = term.normalized === normalized
        ? { type: 'exact', quality: 100 }
        : { type: 'prefix', quality: 85 };
      directTerms.add(term.normalized);
      const candidate = { ...match, query, term };
      const inverseDocumentFrequency = idfOf(term);
      for (let i = 0; i < term.postings.length; i += 3) {
        this.#addFieldMatch(
          fieldMatches,
          candidate,
          term.postings[i],
          term.postings[i + 1],
          term.postings[i + 2],
          inverseDocumentFrequency,
          averageDocumentLength,
        );
      }
    }

    const { length } = normalized;
    if (length >= 3) {
      const maxDistance = length >= 8 ? 2 : 1;
      for (let candidateLength = Math.max(3, length - maxDistance);
        candidateLength <= length + maxDistance;
        candidateLength += 1) {
        const terms = this.#lengths.get(candidateLength);
        if (!terms) continue;
        const useSimd = simd && length <= MAX_TERM_LENGTH && candidateLength <= MAX_TERM_LENGTH;
        if (useSimd) {
          // The kernel filters each chunk to terms within maxDistance, so this
          // loop visits fuzzy hits instead of sweeping the whole bucket.
          for (let offset = 0; offset < terms.length; offset += CHUNK_TERMS) {
            const hitCount = simd.distancesFiltered(normalized, terms, offset, maxDistance);
            const pairs = simd.hits;
            for (let h = 0; h < hitCount; h += 1) {
              const term = terms[offset + pairs[h * 2]];
              if (directTerms.has(term.normalized)) continue;
              this.#addFuzzyMatch(
                fieldMatches,
                query,
                term,
                pairs[h * 2 + 1],
                idfOf,
                averageDocumentLength,
              );
            }
          }
        } else {
          // Scalar pre-pass: a term whose character-multiset difference from
          // the query exceeds twice the edit threshold cannot be within
          // maxDistance (bag distance <= 2 * edit distance) and skips the
          // dynamic program, which dominates this path. Gated to tokens
          // short enough for the fixed scratch buffers; longer tokens keep
          // the plain loop.
          const useBag = length <= MAX_TERM_LENGTH - 2;
          let bagBound = 0;
          let bagQueryCount = 0;
          if (useBag) {
            bagBound = 2 * maxDistance;
            for (let i = 0; i < length; i += 1) {
              const c = normalized.charCodeAt(i);
              if (c < 256) {
                if (bagQueryHist[c] === 0) {
                  bagQueryTouched[bagQueryCount] = c;
                  bagQueryCount += 1;
                }
                bagQueryHist[c] += 1;
              }
            }
          }
          for (let termIndex = 0; termIndex < terms.length; termIndex += 1) {
            const term = terms[termIndex];
            if (directTerms.has(term.normalized)) continue;
            if (useBag && !bagWithin(term.normalized, bagBound, bagQueryCount)) continue;
            const distance = damerauLevenshtein(normalized, term.normalized, maxDistance);
            if (distance > maxDistance) continue;
            this.#addFuzzyMatch(
              fieldMatches,
              query,
              term,
              distance,
              idfOf,
              averageDocumentLength,
            );
          }
          if (useBag) {
            for (let q = 0; q < bagQueryCount; q += 1) {
              bagQueryHist[bagQueryTouched[q]] = 0;
            }
          }
        }
      }
    }
    return fieldMatches;
  }
}

/**
 * An inverted index mapping terms to documents with fuzzy matching
 */
export default class SearchIndex {
  #documents = [];

  /**
   * @type {Record<string, FieldIndex}}
   */
  #index;

  #tokenizer;

  #simd = null;

  /** Actual initialized backend; unsupported token lengths still use scalar distance. */
  get acceleration() {
    return this.#simd ? 'simd' : 'scalar';
  }

  /**
   * @param {IndexConfig} [config] Initialization dependencies and search options
   */
  constructor({
    fields = [],
    locale = 'en',
    stopWords = new Set(),
  } = {}) {
    this.#tokenizer = createTokenizer(locale, stopWords);
    this.#index = {};
    fields.forEach((field) => {
      this.#index[field.name] = new FieldIndex(field, this.#tokenizer);
    });
  }

  /**
   * Create a search index after loading stop words and the requested acceleration backend.
   * @param {IndexConfig} [config] Initialization dependencies and search options
   * @returns {Promise<SearchIndex>} Ready index
   */
  static async create(config = {}) {
    const acceleration = config.acceleration || 'auto';
    if (!['auto', 'scalar', 'simd'].includes(acceleration)) {
      throw new TypeError(`Unknown search acceleration: ${acceleration}`);
    }
    const stopWords = await getStopWords(config.locale || 'en');
    const index = new SearchIndex({ ...config, stopWords });
    if (acceleration !== 'scalar') {
      try {
        index.#simd = await createSimdEngine();
      } catch (error) {
        // Loading/compiling WASM can be forbidden by CSP or unsupported by the browser.
        if (acceleration === 'simd') throw error;
      }
    }
    return index;
  }

  /**
   * Add one document's tokens to the index
   * @param {object} document Search document
   */
  addDocument(document) {
    const documentIndex = this.#documents.length;
    this.#documents.push(document);
    Object.values(this.#index).forEach((fieldIndex) => (
      fieldIndex.addDocument(document, documentIndex, this.#simd)
    ));
  }

  search(query) {
    const queryTokens = this.#tokenizer.tokenize(query)
      .filter(({ normalized }) => normalized.length > 1);
    if (!queryTokens.length) {
      return [];
    }

    /**
     * @type {Map<number, SearchResult>} Results mapped by document index
     */
    const results = new Map();
    queryTokens.forEach((queryToken) => {
      /**
       * @type {Map<number, SearchResult>}
       */
      const bestByDocument = new Map();
      Object.values(this.#index).forEach((fieldIndex) => {
        const fieldMatches = fieldIndex.findMatches(queryToken, this.#simd);
        fieldMatches.forEach((match, documentIndex) => {
          const weightedMatch = { ...match };
          delete weightedMatch.quality;
          delete weightedMatch.tokenIndex;
          const current = bestByDocument.get(documentIndex);
          if (!current || weightedMatch.score > current.score) {
            bestByDocument.set(documentIndex, weightedMatch);
          }
        });
      });

      bestByDocument.forEach((match, documentIndex) => {
        let result = results.get(documentIndex);
        if (!result) {
          result = {
            document: this.#documents[documentIndex],
            documentIndex,
            score: 0,
            matchedCount: 0,
            matches: [],
          };
          results.set(documentIndex, result);
        }
        result.matchedCount += 1;
        result.score += match.score;
        result.matches.push(match);
      });
    });

    return [...results.values()]
      .sort((first, second) => (
        second.score - first.score
        || second.matchedCount - first.matchedCount
        || first.documentIndex - second.documentIndex
      ))
      .map(({ documentIndex, ...result }) => result);
  }
}
