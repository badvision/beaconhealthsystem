/**
 * filterState helpers (scripts/filter-state.js) and the URL schemas of the split
 * filter blocks: legacy deep links map to the canonical params.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  splitValues, readParam, toPage, emptyState, stateFromParams, urlSyncKeys, legacyParams,
  withoutParams, normalizeState, pageOf, withLocked, sameFilter, SEARCH_SCHEMA,
} from '../scripts/filter-state.js';
import { EVENT_SCHEMA } from '../scripts/events.js';
import { NEWS_SCHEMA } from '../scripts/news.js';
import { syncUrlState } from '../scripts/block-bus.js';

test('splitValues / readParam / toPage', () => {
  assert.deepEqual(splitValues(' a, b ,a,,'), ['a', 'b']);
  assert.deepEqual(splitValues(['x', ' y ', '']), ['x', 'y']);
  assert.deepEqual(splitValues(''), []);
  assert.equal(readParam(new URLSearchParams('query=x&q='), ['q', 'query']), 'x');
  assert.equal(readParam('q=first&query=second', ['q', 'query']), 'first');
  assert.equal(toPage('3'), 3);
  assert.equal(toPage('1'), '');
  assert.equal(toPage('abc'), '');
  assert.equal(toPage(-2), '');
});

test('search: ?query= (site-search, header, external results page) restores q', () => {
  assert.deepEqual(stateFromParams('query=heart+care', SEARCH_SCHEMA), {
    q: 'heart care', facets: {}, sort: '', page: '',
  });
  assert.equal(stateFromParams('q=new&query=old', SEARCH_SCHEMA).q, 'new');
  assert.deepEqual(urlSyncKeys(SEARCH_SCHEMA), ['q', 'page']);
  assert.deepEqual(legacyParams('query=x&utm_source=y', SEARCH_SCHEMA), ['query']);
  assert.equal(withoutParams('query=x&utm_source=y', ['query']), 'utm_source=y');
  assert.equal(withoutParams('query=x', ['query']), '');
});

test('events: combined event-list params and The Events Calendar params', () => {
  const s = stateFromParams('q=yoga&category=Cancer,Support&venue=Memorial&past=1&page=2', EVENT_SCHEMA);
  assert.equal(s.q, 'yoga');
  assert.deepEqual(s.facets.category, ['Cancer', 'Support']);
  assert.deepEqual(s.facets.venue, ['Memorial']);
  assert.equal(s.past, '1');
  assert.equal(s.page, 2);
  const tribe = stateFromParams('tribe-bar-search=cpr&eventDisplay=past&tribe-bar-date=2026-12-01&tribe_eventcategory=CPR', EVENT_SCHEMA);
  assert.equal(tribe.q, 'cpr');
  assert.equal(tribe.past, '1');
  assert.equal(tribe.from, '2026-12-01');
  assert.deepEqual(tribe.facets.category, ['CPR']);
  assert.equal(stateFromParams('eventDisplay=list', EVENT_SCHEMA).past, '');
  assert.equal(stateFromParams('from=yesterday', EVENT_SCHEMA).from, '', 'non-ISO dates are ignored');
  assert.deepEqual(legacyParams('tribe-bar-search=x&q=y', EVENT_SCHEMA), ['tribe-bar-search']);
  assert.deepEqual(urlSyncKeys(EVENT_SCHEMA), ['q', 'category', 'venue', 'city', 'day', 'time', 'past', 'from', 'to', 'page']);
});

test('news: article-list params and WordPress ?s ?paged ?category_name', () => {
  const s = stateFromParams('s=flu&paged=3&category_name=Feature%20Story&author_name=Jane', NEWS_SCHEMA);
  assert.equal(s.q, 'flu');
  assert.equal(s.page, 3);
  assert.deepEqual(s.facets, { category: ['Feature Story'], tag: [], author: ['Jane'] });
  assert.deepEqual(urlSyncKeys(NEWS_SCHEMA), ['q', 'category', 'tag', 'author', 'page']);
});

test('emitted state round-trips through the wire urlSync (no ?page=1, no empty params)', () => {
  const state = normalizeState({
    q: ' cpr ', facets: { category: 'A,B', venue: [] }, page: 1, past: '',
  });
  assert.deepEqual(state, {
    q: 'cpr', facets: { category: ['A', 'B'], venue: [] }, sort: '', page: '', past: '',
  });
  const qs = syncUrlState('utm=1&query=old', state, urlSyncKeys(EVENT_SCHEMA).join(','));
  assert.equal(qs, 'utm=1&query=old&q=cpr&category=A%2CB');
  const back = stateFromParams(qs, EVENT_SCHEMA);
  assert.equal(back.q, 'cpr');
  assert.deepEqual(back.facets.category, ['A', 'B']);
  assert.equal(pageOf(back), 1);
  assert.equal(pageOf({ page: 4 }), 4);
});

test('locked pre-filters win and sameFilter ignores the page', () => {
  const locked = withLocked({ q: 'x', facets: { venue: ['Other'], category: ['C'] } }, { venue: 'Century Center', organizer: '' });
  assert.deepEqual(locked.facets, { venue: ['Century Center'], category: ['C'] });
  assert.ok(sameFilter({ q: 'a', facets: { c: ['1', '2'] }, page: 3 }, { q: 'a', facets: { c: ['2', '1'], d: [] } }));
  assert.ok(!sameFilter({ q: 'a' }, { q: 'b' }));
  assert.deepEqual(emptyState(NEWS_SCHEMA), {
    q: '', facets: { category: [], tag: [], author: [] }, sort: '', page: '',
  });
});
