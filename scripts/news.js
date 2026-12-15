/**
 * news.js — shared, DOM-free news logic for the news-filter and article-list blocks:
 * index row normalisation, filter matching and the `filterState` URL schema.
 */
import { splitList, parseIndexDate } from './query-index.js';
import { splitValues } from './filter-state.js';

export const NEWS_DEFAULTS = {
  index: '/query-index.json',
  // fallback sheet (generated from the imported posts) while the live index is empty or missing
  fallback: '/news/news-index.json',
  path: '/news/',
};

/** Returns the first non-empty value among candidate keys of an index row. */
function pick(row, ...keys) {
  const key = keys.find((k) => row[k] !== undefined && `${row[k]}`.trim() !== '' && `${row[k]}` !== '0');
  return key ? `${row[key]}`.trim() : '';
}

export function slug(value) {
  return `${value || ''}`.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Normalises an index row into an article record. */
export function toArticle(row) {
  const date = parseIndexDate(pick(row, 'date', 'publicationDate', 'publication-date', 'published', 'publishDate', 'lastModified'));
  return {
    path: pick(row, 'path'),
    title: pick(row, 'title', 'og:title') || pick(row, 'path'),
    description: pick(row, 'description', 'excerpt'),
    image: pick(row, 'image', 'og:image'),
    author: pick(row, 'author'),
    template: pick(row, 'template'),
    categories: splitList(pick(row, 'category', 'categories')),
    tags: splitList(pick(row, 'tags', 'tag')),
    date,
  };
}

/** Any wanted value (slug-compared) among the article's values; no wanted values = match. */
export function matchesList(values, wanted) {
  if (!wanted.length) return true;
  const have = values.map(slug);
  return wanted.some((w) => have.includes(slug(w)));
}

/**
 * The articles in scope of a list's config (path prefixes, templates), excluding the
 * current page, newest first. No user filters applied.
 * @param {object[]} articles from toArticle
 * @param {object} config `path` (comma list, default /news/), `template`
 * @param {string} [here] current page path (excluded)
 */
export function scopeArticles(articles, config = {}, here = '') {
  const prefixes = splitList(config.path === undefined ? NEWS_DEFAULTS.path : config.path)
    .map((p) => (p.endsWith('/') ? p : `${p}/`));
  const templates = splitList(config.template).map(slug);
  return articles
    .filter((a) => a.path && a.path !== here)
    .filter((a) => !prefixes.length || prefixes.some((p) => p === '/' || (a.path.startsWith(p) && a.path !== p)))
    .filter((a) => !templates.length || templates.includes(slug(a.template)))
    .sort((a, b) => (b.date ? b.date.getTime() : 0) - (a.date ? a.date.getTime() : 0));
}

/**
 * Applies user filters to articles: `category`/`tag` (any value), `author`, keyword `q`
 * (title + description). Accepts the legacy flat shape ({category, tag, author, q}) or a
 * filterState ({q, facets: {category, tag, author}}).
 */
export function articleMatches(article, filters = {}) {
  const facets = filters.facets || filters;
  const cats = splitValues(facets.category);
  const tags = splitValues(facets.tag);
  const authors = splitValues(facets.author).map(slug);
  const q = `${filters.q || ''}`.trim().toLowerCase();
  return matchesList(article.categories, cats)
    && matchesList(article.tags, tags)
    && (!authors.length || authors.includes(slug(article.author)))
    && (!q || `${article.title} ${article.description}`.toLowerCase().includes(q));
}

export function filterArticles(articles, filters, config, here = '') {
  return scopeArticles(articles, config, here).filter((a) => articleMatches(a, filters));
}

/** Facet values present in a set of articles, most frequent first (ties alphabetical). */
export function newsFacetValues(articles, facet, max = 50) {
  const counts = new Map();
  const values = (a) => {
    if (facet === 'category') return a.categories;
    if (facet === 'tag') return a.tags;
    return a.author ? [a.author] : [];
  };
  articles.forEach((a) => values(a).forEach((v) => {
    const key = slug(v);
    const current = counts.get(key) || { label: v, count: 0 };
    current.count += 1;
    counts.set(key, current);
  }));
  return [...counts.values()]
    .sort((x, y) => y.count - x.count || x.label.localeCompare(y.label))
    .slice(0, max)
    .map((x) => x.label);
}

/** News `filterState` URL schema (`s` = the WordPress search param of the source site). */
export const NEWS_SCHEMA = {
  q: ['q', 's'],
  page: ['page', 'paged'],
  facets: {
    category: ['category', 'category_name'],
    tag: ['tag'],
    author: ['author', 'author_name'],
  },
};

export const NEWS_LOCK_KEYS = ['category', 'tag', 'author'];

/**
 * News articles matching `filters` in fuzzy relevance order: scope and facets
 * apply exactly as in `filterArticles`, but `q` goes through the search engine
 * (scripts/fuzzy-search: Damerau–Levenshtein fuzzy + BM25) instead of
 * substring, so near-miss queries still match and results are relevance-ranked.
 * @returns {Promise<object[]|null>} Ranked articles, or null when `q` is empty
 *   or the engine is unavailable — callers fall back to `filterArticles`.
 */
export async function rankedArticles(articles, filters = {}, config = {}, here = '') {
  const { rankDocs, NEWS_FIELDS } = await import('./fuzzy-search/rank.js');
  const ranked = await rankDocs(articles, NEWS_FIELDS, filters.q);
  if (!ranked) return null;
  const scoped = new Set(scopeArticles(articles, config, here));
  return ranked
    .filter((a) => scoped.has(a) && articleMatches(a, { ...filters, q: '' }));
}
