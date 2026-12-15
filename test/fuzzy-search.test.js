/**
 * Fuzzy relevance ranking: scripts/fuzzy-search/rank.js plus the ranked
 * wrappers in scripts/news.js (rankedArticles) and scripts/events.js
 * (rankedEvents). Runs on the scalar backend in Node (WASM needs an HTTP
 * fetch, which 'auto' degrades from); outputs match the SIMD backend per the
 * engine's own differential tests.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { rankDocs, NEWS_FIELDS } from '../scripts/fuzzy-search/rank.js';
import { toArticle, rankedArticles } from '../scripts/news.js';
import { normaliseEvent, rankedEvents } from '../scripts/events.js';

const article = (o) => toArticle({
  path: o.path || '/news/x',
  title: o.title || 'Article',
  description: o.description || '',
  author: o.author || '',
  category: o.category || '',
  tags: o.tags || '',
  date: o.date || '',
});

const articles = [
  article({
    path: '/news/cancer-care',
    title: 'Complete cancer care at Beacon',
    description: 'Tumor board and treatment planning.',
  }),
  article({
    path: '/news/heart-care',
    title: 'Heart care center opens',
    description: 'New cardiac rehab wing.',
  }),
  article({
    path: '/news/nursing',
    title: 'Nursing excellence awards',
    description: 'Our cancer nurses shine.',
  }),
  article({
    path: '/news/cancer-screening',
    title: 'Cancer screening events',
    description: 'Free screenings this month.',
    tags: 'cancer, events',
  }),
];

test('rankDocs: empty or missing query returns null', async () => {
  assert.equal(await rankDocs(articles, NEWS_FIELDS, ''), null);
  assert.equal(await rankDocs(articles, NEWS_FIELDS, '   '), null);
  assert.equal(await rankDocs([], NEWS_FIELDS, 'cancer'), null);
});

test('rankDocs: typo-tolerant fuzzy match finds near-miss queries', async () => {
  const ranked = await rankDocs(articles, NEWS_FIELDS, 'caner');
  assert.ok(ranked, 'engine available on the scalar backend');
  const paths = ranked.map((a) => a.path);
  assert.deepEqual(
    paths.sort(),
    ['/news/cancer-care', '/news/cancer-screening', '/news/nursing'].sort(),
    'every article carrying "cancer" matches the typo; the heart article does not',
  );
});

test('rankDocs: relevance order — title match (weight 3) outranks description-only (weight 1)', async () => {
  const ranked = await rankDocs(articles, NEWS_FIELDS, 'cancer');
  const paths = ranked.map((a) => a.path);
  assert.ok(
    paths.indexOf('/news/cancer-care') < paths.indexOf('/news/nursing'),
    'title match ranks above description-only match',
  );
});

test('rankDocs: very short queries are not searched (engine semantics)', async () => {
  // klcodanr/fuzzy-site-search intentionally avoids substring matching and
  // does not search tokens shorter than the engine's minimum — empty results,
  // not a fallback to the substring matcher
  assert.deepEqual(await rankDocs(articles, NEWS_FIELDS, 'ca'), []);
  assert.deepEqual(await rankDocs(articles, NEWS_FIELDS, 'c'), []);
});

test('rankDocs: repeated queries reuse the cached index', async () => {
  const docs = [...articles];
  const first = await rankDocs(docs, NEWS_FIELDS, 'heart');
  const second = await rankDocs(docs, NEWS_FIELDS, 'heart');
  assert.deepEqual(second, first);
});

test('rankedArticles: facets apply on top of fuzzy ranking; empty q → null', async () => {
  assert.equal(await rankedArticles(articles, { q: '' }, {}, '/news'), null);
  const ranked = await rankedArticles(articles, { q: 'caner', facets: { tag: 'events' } }, {}, '/news');
  assert.ok(ranked);
  assert.deepEqual(ranked.map((a) => a.path), ['/news/cancer-screening']);
});

const ev = (o) => normaliseEvent({
  title: 'Event',
  path: '/event/x',
  venue: 'Memorial Hospital',
  city: 'South Bend',
  category: 'Cancer, Support',
  ...o,
});

const now = new Date('2026-12-12T12:00:00-05:00');
const events = [
  ev({
    title: 'Breastfeeding and Returning to Work or School',
    path: '/event/breastfeeding',
    start: '2026-12-15T16:30:00-05:00',
    end: '2026-12-15T17:30:00-05:00',
  }),
  ev({
    title: 'Cancer Support Group',
    path: '/event/support-group',
    start: '2026-12-14T18:00:00-05:00',
    end: '2026-12-14T19:00:00-05:00',
  }),
];

test('rankedEvents: fuzzy match ranks the near-miss event first', async () => {
  const ranked = await rankedEvents(events, { q: 'breastfeding' }, now);
  assert.ok(ranked);
  assert.equal(ranked[0].path, '/event/breastfeeding');
});

test('rankedEvents: empty q → null; date window still applies', async () => {
  assert.equal(await rankedEvents(events, { q: '' }, now), null);
  const past = await rankedEvents(events, { q: 'cancer', past: '1' }, now);
  assert.ok(past);
  assert.equal(past.length, 0, 'upcoming events are excluded from the past window');
});
