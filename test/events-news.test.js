/**
 * Event and news matching (scripts/events.js, scripts/news.js), shared by the split
 * filter/list blocks and the deprecated combined blocks.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  normaliseEvent, eventMatches, selectEvents, filterOptions, dayKey, timeOfDay, formatRange,
} from '../scripts/events.js';
import {
  toArticle, scopeArticles, articleMatches, filterArticles, newsFacetValues, slug,
} from '../scripts/news.js';

const ev = (o) => normaliseEvent({
  title: 'Event', path: '/event/x', venue: 'Memorial Hospital', city: 'South Bend', category: 'Cancer, Support', ...o,
});

const now = new Date('2026-12-12T12:00:00-05:00');
const events = [
  ev({ title: 'Yoga for survivors', startDate: '2026-12-14T09:00:00-05:00', endDate: '2026-12-14T10:00:00-05:00' }),
  ev({
    title: 'CPR class', startDate: '2026-12-20T18:00:00-05:00', endDate: '2026-12-20T20:00:00-05:00', venue: 'Elkhart General Hospital', city: 'Elkhart', category: 'CPR', organizer: 'Beacon Health System, Red Cross',
  }),
  ev({ title: 'Past talk', startDate: '2026-11-01T14:00:00-04:00', endDate: '2026-11-01T15:00:00-04:00' }),
  ev({ title: 'Undated' }),
];

test('normaliseEvent: index column aliases, dates, lists', () => {
  const e = normaliseEvent({
    eventTitle: 'T', url: '/e', start: '2026-12-01T10:00:00Z', categories: 'A; B', allDay: 'yes',
  });
  assert.equal(e.title, 'T');
  assert.equal(e.path, '/e');
  assert.deepEqual(e.categories, ['A', 'B']);
  assert.equal(e.allDay, true);
  assert.equal(e.end.getTime(), e.start.getTime(), 'no end date → start');
});

test('site time zone helpers', () => {
  // 03:30 UTC is still the previous evening in Indiana
  assert.equal(dayKey(new Date('2026-12-15T03:30:00Z')), '2026-12-14');
  assert.equal(timeOfDay(new Date('2026-12-14T14:00:00Z')), 'Morning');
  assert.equal(timeOfDay(new Date('2026-12-14T23:00:00Z')), 'Evening');
  assert.equal(formatRange(events[0], now), 'December 14 @ 9:00 am - 10:00 am');
});

test('eventMatches: facets (any value, all facets), organizer list, q words, day/time, date range', () => {
  const [yoga, cpr] = events;
  assert.ok(eventMatches(yoga, { facets: { category: ['support'] } }));
  assert.ok(!eventMatches(cpr, { facets: { category: ['Support'] } }));
  assert.ok(eventMatches(cpr, { facets: { category: ['Support', 'CPR'], city: ['elkhart'] } }));
  assert.ok(!eventMatches(cpr, { facets: { category: ['CPR'], city: ['South Bend'] } }));
  assert.ok(eventMatches(cpr, { facets: { organizer: ['Red Cross'] } }));
  assert.ok(eventMatches(yoga, { q: 'yoga memorial' }));
  assert.ok(!eventMatches(yoga, { q: 'yoga elkhart' }));
  assert.ok(eventMatches(yoga, { facets: { day: ['Monday'], time: ['Morning'] } }));
  assert.ok(!eventMatches(cpr, { facets: { time: ['Morning'] } }));
  assert.ok(eventMatches(cpr, { from: '2026-12-20', to: '2026-12-20' }));
  assert.ok(!eventMatches(yoga, { from: '2026-12-15' }));
  assert.ok(eventMatches(yoga, { facets: { venue: 'Memorial Hospital' } }), 'string facet values are accepted');
});

test('selectEvents: upcoming by default, past newest first, a date range replaces the split', () => {
  assert.deepEqual(selectEvents(events, {}, now).map((e) => e.title), ['Yoga for survivors', 'CPR class']);
  assert.deepEqual(selectEvents(events, { past: '1' }, now).map((e) => e.title), ['Past talk']);
  assert.deepEqual(
    selectEvents(events, { from: '2026-10-01', to: '2026-12-31' }, now).map((e) => e.title),
    ['Past talk', 'Yoga for survivors', 'CPR class'],
  );
});

test('filterOptions: values present in the data only', () => {
  const opts = Object.fromEntries(filterOptions(events.slice(0, 2)).map(([k, , v]) => [k, v]));
  assert.deepEqual(opts.category, ['Cancer', 'CPR', 'Support']);
  assert.deepEqual(opts.city, ['Elkhart', 'South Bend']);
  assert.deepEqual(opts.day, ['Sunday', 'Monday']);
  assert.deepEqual(opts.time, ['Morning', 'Evening']);
});

const articles = [
  {
    path: '/news/2026/a', title: 'Flu shots now', description: 'Get vaccinated', date: '2026-11-02', category: 'Feature Story', tags: 'flu, vaccine', author: 'Jane Doe',
  },
  {
    path: '/news/2026/b', title: 'New tower', description: 'Construction', date: '2026-12-01', category: 'News', tags: 'building', author: 'John Roe',
  },
  {
    path: '/news/2025/c', title: 'Flu season', description: '', date: '2025-10-01', category: 'Feature Story', tags: 'flu', author: 'Jane Doe', template: 'news-article',
  },
  { path: '/about', title: 'About', date: '2026-01-01' },
].map(toArticle);

test('news scope: path prefixes, templates, current page excluded, newest first', () => {
  assert.deepEqual(scopeArticles(articles, {}).map((a) => a.path), ['/news/2026/b', '/news/2026/a', '/news/2025/c']);
  assert.deepEqual(scopeArticles(articles, { template: 'News Article' }).map((a) => a.path), ['/news/2025/c']);
  assert.deepEqual(scopeArticles(articles, {}, '/news/2026/b').map((a) => a.path), ['/news/2026/a', '/news/2025/c']);
});

test('news matching: legacy flat filters and filterState are equivalent', () => {
  const flat = filterArticles(articles, {
    category: 'feature-story', tag: '', author: '', q: 'flu',
  }, {});
  const wired = filterArticles(articles, { q: 'flu', facets: { category: ['Feature Story'], tag: [], author: [] } }, {});
  assert.deepEqual(flat.map((a) => a.path), ['/news/2026/a', '/news/2025/c']);
  assert.deepEqual(wired, flat);
  assert.ok(articleMatches(articles[0], { facets: { tag: ['vaccine', 'other'] } }));
  assert.ok(!articleMatches(articles[0], { facets: { author: ['John Roe'] } }));
  assert.equal(slug(' Feature Story! '), 'feature-story');
});

test('newsFacetValues: most frequent first', () => {
  const scoped = scopeArticles(articles, {});
  assert.deepEqual(newsFacetValues(scoped, 'tag'), ['flu', 'building', 'vaccine']);
  assert.deepEqual(newsFacetValues(scoped, 'author'), ['Jane Doe', 'John Roe']);
  assert.deepEqual(newsFacetValues(scoped, 'category', 1), ['Feature Story']);
});
