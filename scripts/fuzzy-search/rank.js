/*
 * rank.js — fuzzy relevance ranking for the query-index-driven news and event lists.
 *
 * Wraps the in-browser search engine in scripts/fuzzy-search/core.js — the
 * site-search engine from https://github.com/klcodanr/fuzzy-site-search
 * (BM25 scoring, locale-aware tokenization and stop words, exact and prefix
 * matches plus Damerau–Levenshtein typo correction for longer words; no
 * substring matching, and queries whose tokens are too short are not
 * searched) — as a ranking service: one index per document set
 * (WeakMap-cached), then relevance-ordered queries. The engine is loaded on
 * demand (dynamic import from the callers), so pages without a keyword query
 * never fetch it. Plain JavaScript, no WASM and no runtime dependencies.
 */
import SearchIndex from './core.js';

const cache = new WeakMap();

/** News article records (scripts/news.js toArticle) → searchable fields. */
export const NEWS_FIELDS = [
  { name: 'title', weight: 3 },
  { name: 'description', weight: 1 },
  { name: 'categories', weight: 2, get: (doc) => doc.categories.join(' ') },
  { name: 'tags', weight: 2, get: (doc) => doc.tags.join(' ') },
  { name: 'author', weight: 1 },
];

/** Event records (scripts/events.js normaliseEvent) → searchable fields. */
export const EVENT_FIELDS = [
  { name: 'title', weight: 3 },
  { name: 'description', weight: 2 },
  { name: 'categories', weight: 2, get: (doc) => doc.categories.join(' ') },
  { name: 'venue', weight: 1 },
  { name: 'city', weight: 1 },
  { name: 'organizer', weight: 1 },
];

/**
 * Ranks `docs` against `q` in BM25 relevance order (fuzzy: near-miss tokens
 * match). `docs` must keep stable identity across calls for the cache.
 * @param {object[]} docs Document records
 * @param {object[]} fields Field definitions (NEWS_FIELDS / EVENT_FIELDS)
 * @param {string} q Query string
 * @returns {Promise<object[]|null>} Ranked documents, or null when there is no
 *   query or the engine cannot load (callers fall back to substring matching)
 */
export async function rankDocs(docs, fields, q) {
  const query = `${q || ''}`.trim();
  if (!query || !docs.length) return null;
  let index = cache.get(docs);
  if (!index) {
    try {
      index = await SearchIndex.create({ fields, locale: 'en' });
      docs.forEach((doc) => index.addDocument(doc));
      cache.set(docs, index);
    } catch (e) {
      return null;
    }
  }
  return index.search(query).map(({ document: doc }) => doc);
}
