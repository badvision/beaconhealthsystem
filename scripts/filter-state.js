/**
 * filter-state.js — shared `filterState` helpers for the Beacon filter and list blocks
 * (search-box / search-results, event-filter / event-list, news-filter / article-list).
 *
 * The `filterState` wire value is:
 *   { q: string, facets: { <name>: string[] }, sort: string, page: number|'' , ...extra }
 * `page` is '' on the first page so the wire's `urlSync` drops `?page=1`; extra fields
 * (e.g. events `past`, `from`, `to`) are plain strings ('' = unset), so `urlSync` keeps
 * the URL clean. Facet arrays are written to the URL comma-joined.
 *
 * A schema maps every state field to the query params it is read from. The first name
 * is the canonical (urlSync) name; the others are legacy aliases kept for old deep links:
 *   { q: ['q', 'query'], page: ['page'], facets: { category: ['category'] },
 *     extra: { past: { names: ['past', 'eventDisplay'], parse: (v) => ... } } }
 *
 * Pure: no DOM, no window (Node-testable).
 */

/** Field spec → { names, parse }. */
function spec(field) {
  if (Array.isArray(field)) return { names: field, parse: (v) => v };
  if (field && typeof field === 'object') {
    return { names: field.names || [], parse: field.parse || ((v) => v) };
  }
  return { names: [], parse: (v) => v };
}

/** Comma-separated (or array) values → trimmed, de-duplicated, non-empty strings. */
export function splitValues(value) {
  if (value === undefined || value === null || value === '') return [];
  const list = Array.isArray(value) ? value : `${value}`.split(',');
  return [...new Set(list.map((v) => `${v}`.trim()).filter(Boolean))];
}

const facetSlug = (v) => `${v || ''}`.toLowerCase().trim().replace(/&amp;/g, '&').replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');

/**
 * The option value a facet value selects: options compare as slugs, so a deep link
 * `?category=childbirth-classes` (or a redirected archive slug) selects "ChildBirth Classes".
 * Returns '' when no option matches.
 */
export function matchOption(optionValues, value) {
  const want = facetSlug(value);
  if (!want) return '';
  return [...optionValues].find((o) => o === value)
    || [...optionValues].find((o) => facetSlug(o) === want) || '';
}

/** First non-empty param among `names` ('' when none). */
export function readParam(params, names) {
  const p = params instanceof URLSearchParams ? params : new URLSearchParams(params || '');
  const name = names.find((n) => (p.get(n) || '').trim() !== '');
  return name ? p.get(name).trim() : '';
}

/** Page number from a param value: integers > 1 stay, anything else is '' (first page). */
export function toPage(value) {
  const n = parseInt(value, 10);
  return Number.isFinite(n) && n > 1 ? n : '';
}

/** An empty filterState for a schema. */
export function emptyState(schema = {}) {
  const facets = {};
  Object.keys(schema.facets || {}).forEach((k) => { facets[k] = []; });
  const extra = {};
  Object.keys(schema.extra || {}).forEach((k) => { extra[k] = ''; });
  return {
    q: '', facets, sort: '', page: '', ...extra,
  };
}

/**
 * Builds a filterState from a query string, honouring legacy aliases.
 * @param {URLSearchParams|string} params query params
 * @param {object} schema field → param names (see file header)
 * @returns {object} filterState
 */
export function stateFromParams(params, schema = {}) {
  const p = params instanceof URLSearchParams ? params : new URLSearchParams(params || '');
  const state = emptyState(schema);
  if (schema.q) {
    const q = spec(schema.q);
    state.q = q.parse(readParam(p, q.names));
  }
  if (schema.sort) {
    const s = spec(schema.sort);
    state.sort = s.parse(readParam(p, s.names));
  }
  if (schema.page) state.page = toPage(readParam(p, spec(schema.page).names));
  Object.entries(schema.facets || {}).forEach(([name, field]) => {
    const f = spec(field);
    state.facets[name] = splitValues(f.parse(readParam(p, f.names)));
  });
  Object.entries(schema.extra || {}).forEach(([name, field]) => {
    const f = spec(field);
    const v = f.parse(readParam(p, f.names));
    state[name] = v === undefined || v === null ? '' : `${v}`;
  });
  return state;
}

/** Canonical param names of a schema, in urlSync order: q, facets, extra, sort, page. */
export function urlSyncKeys(schema = {}) {
  const first = (field) => spec(field).names[0];
  return [
    schema.q ? first(schema.q) : null,
    ...Object.values(schema.facets || {}).map(first),
    ...Object.values(schema.extra || {}).map(first),
    schema.sort ? first(schema.sort) : null,
    schema.page ? first(schema.page) : null,
  ].filter(Boolean);
}

/** Legacy alias params present in a query string (names that are not canonical). */
export function legacyParams(params, schema = {}) {
  const p = params instanceof URLSearchParams ? params : new URLSearchParams(params || '');
  const fields = [schema.q, schema.sort, schema.page, ...Object.values(schema.facets || {}),
    ...Object.values(schema.extra || {})].filter(Boolean);
  const canonical = new Set(urlSyncKeys(schema));
  return [...new Set(fields.flatMap((f) => spec(f).names.slice(1)))]
    .filter((n) => !canonical.has(n) && p.has(n));
}

/** A query string without the given params ('' when nothing is left). */
export function withoutParams(search, names) {
  const p = new URLSearchParams(search || '');
  names.forEach((n) => p.delete(n));
  return p.toString();
}

/**
 * Normalizes a filterState for emitting: q trimmed, facets as arrays, page '' on page 1.
 * Unknown fields are kept.
 */
export function normalizeState(state = {}) {
  const facets = {};
  Object.entries(state.facets || {}).forEach(([k, v]) => { facets[k] = splitValues(v); });
  return {
    ...state,
    q: `${state.q || ''}`.trim(),
    facets,
    sort: state.sort || '',
    page: toPage(state.page),
  };
}

/** Current page number of a filterState (1-based). */
export function pageOf(state) {
  return toPage(state && state.page) || 1;
}

/**
 * Merges locked pre-filters (binding config of the list, e.g. a venue page's venue) into a
 * state's facets: a locked facet always wins and cannot be cleared by the filter.
 * @param {object} state filterState
 * @param {object} locked { facetName: value|values }
 */
export function withLocked(state, locked = {}) {
  const out = normalizeState(state);
  Object.entries(locked).forEach(([k, v]) => {
    const values = splitValues(v);
    if (values.length) out.facets[k] = values;
  });
  return out;
}

/** Same filter (ignoring the page)? Used to reset paging when the filter changes. */
export function sameFilter(a, b) {
  const strip = (s) => {
    const n = normalizeState(s || {});
    delete n.page;
    const facets = {};
    Object.keys(n.facets).sort().forEach((k) => {
      if (n.facets[k].length) facets[k] = [...n.facets[k]].sort();
    });
    n.facets = facets;
    return JSON.stringify(Object.keys(n).sort().reduce((o, k) => ({ ...o, [k]: n[k] }), {}));
  };
  return strip(a) === strip(b);
}

/**
 * Site search (search-box → search-results) `filterState` URL schema: `q`, with the
 * `?query=` param of the combined site-search block, the header search and the external
 * Yext results page as a legacy alias.
 */
export const SEARCH_SCHEMA = {
  q: ['q', 'query'],
  page: ['page'],
};
