/** Maximum UTF-16 token length handled by the fixed SIMD scratch matrices. */
export const MAX_TERM_LENGTH = 64;
/** Packed terms per allocation; each group contains eight independent lanes. */
export const CHUNK_TERMS = 256;

let compiledModule;

/**
 * Instantiate independent dictionary memory while sharing compilation across indexes.
 * Initialization errors deliberately propagate: the caller chooses auto or strict SIMD.
 * @returns {Promise<object>} Synchronous SIMD distance engine
 */
export default async function createSimdEngine() {
  if (!compiledModule) {
    compiledModule = (async () => {
      const response = await fetch(new URL('./simd.wasm', import.meta.url));
      if (!response.ok) throw new Error(`Search SIMD fetch failed: ${response.status}`);
      return WebAssembly.compile(await response.arrayBuffer());
    })();
  }
  const module = await compiledModule;
  const instance = await WebAssembly.instantiate(module);
  const {
    memory, __heap_base: heapBase, query_buffer: queryBuffer,
    distance_buffer: distanceBuffer, filter_buffer: filterBuffer,
    distance_batch: distanceBatch, distance_filtered: distanceFilteredWasm,
  } = instance.exports;
  let nextAddress = Number(heapBase.value);
  let words = new Uint16Array(memory.buffer);
  let output = new Uint16Array(memory.buffer, distanceBuffer(), CHUNK_TERMS);
  let hits = new Uint16Array(memory.buffer, filterBuffer(), CHUNK_TERMS * 2);
  const queryAddress = queryBuffer();
  const buckets = new WeakMap();
  let lastQuery;

  /** Write the query into shared scratch unless it is already loaded. */
  function loadQuery(normalized) {
    if (normalized === lastQuery) return;
    const start = queryAddress / Uint16Array.BYTES_PER_ELEMENT;
    for (let i = 0; i < normalized.length; i += 1) {
      words[start + i] = normalized.charCodeAt(i);
    }
    lastQuery = normalized;
  }

  return {
    /** Append just the new term; existing packed vocabulary is never copied. */
    append(terms, normalized) {
      const { length } = normalized;
      if (length < 3 || length > MAX_TERM_LENGTH) return;
      let chunks = buckets.get(terms);
      if (!chunks) {
        chunks = [];
        buckets.set(terms, chunks);
      }
      const position = terms.length - 1;
      const chunk = Math.floor(position / CHUNK_TERMS);
      if (position % CHUNK_TERMS === 0) {
        const address = nextAddress;
        nextAddress += length * CHUNK_TERMS * Uint16Array.BYTES_PER_ELEMENT;
        if (nextAddress > memory.buffer.byteLength) {
          memory.grow(Math.ceil((nextAddress - memory.buffer.byteLength) / 65536));
          words = new Uint16Array(memory.buffer);
          output = new Uint16Array(memory.buffer, distanceBuffer(), CHUNK_TERMS);
          hits = new Uint16Array(memory.buffer, filterBuffer(), CHUNK_TERMS * 2);
        }
        chunks.push(address);
      }
      const lane = position % 8;
      const group = Math.floor((position % CHUNK_TERMS) / 8);
      const start = chunks[chunk] / Uint16Array.BYTES_PER_ELEMENT + group * length * 8 + lane;
      for (let i = 0; i < length; i += 1) words[start + i * 8] = normalized.charCodeAt(i);
    },

    /** Results share fixed scratch memory and must be consumed before the next call. */
    distances(normalized, terms, offset, maxDistance) {
      loadQuery(normalized);
      distanceBatch(
        buckets.get(terms)[offset / CHUNK_TERMS],
        terms[0].normalized.length,
        normalized.length,
        Math.min(CHUNK_TERMS, terms.length - offset),
        maxDistance,
      );
      return output;
    },

    /**
     * Distances for one chunk, filtered to terms within maxDistance.
     * @param {string} normalized Query token
     * @param {Array<Term>} terms Length-bucket terms being scanned
     * @param {number} offset Chunk start within the bucket
     * @param {number} maxDistance Edit threshold
     * @returns {number} Hit count; pairs live in the shared `hits` view
     */
    distancesFiltered(normalized, terms, offset, maxDistance) {
      loadQuery(normalized);
      return distanceFilteredWasm(
        buckets.get(terms)[offset / CHUNK_TERMS],
        terms[0].normalized.length,
        normalized.length,
        Math.min(CHUNK_TERMS, terms.length - offset),
        maxDistance,
      );
    },

    /** Shared (relative index, distance) pairs; valid until the next filtered call. */
    get hits() {
      return hits;
    },
  };
}
