/**
 * Query index fallback (scripts/query-index.js): the lists read the live index first and the
 * generated sheet when the index 404s or is empty; facet values compare as slugs
 * (scripts/events.js facetKey, scripts/filter-state.js matchOption).
 */
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  indexSources, queryIndexWithFallback, clearIndexCache,
} from '../scripts/query-index.js';
import { normaliseEvent, eventMatches, facetKey } from '../scripts/events.js';
import { matchOption } from '../scripts/filter-state.js';

const NEWS = { defaultSource: '/query-index.json', defaultFallback: '/news/news-index.json' };

test('indexSources: live index, then the fallback sheet (repo copy first on localhost)', () => {
  assert.deepEqual(indexSources(NEWS, 'www.beaconhealthsystem.org').map((s) => s.url), ['/query-index.json', '/news/news-index.json']);
  assert.deepEqual(indexSources(NEWS, 'localhost').map((s) => s.url), ['/query-index.json', '/content/news/news-index.json', '/news/news-index.json']);
  assert.deepEqual(indexSources({ ...NEWS, source: '/x.json', fallback: '/y.json' }, 'main--a--b.aem.page'), [
    { url: '/x.json', primary: true }, { url: '/y.json', primary: false }]);
  assert.deepEqual(indexSources({ ...NEWS, fallback: 'off' }, 'localhost').map((s) => s.url), ['/query-index.json']);
  assert.deepEqual(indexSources({ ...NEWS, fallback: '/query-index.json' }, 'x').map((s) => s.url), ['/query-index.json'], 'duplicates dropped');
  assert.deepEqual(indexSources({ defaultSource: '/a.json' }, 'x').map((s) => s.url), ['/a.json'], 'no fallback configured');
});

/** fetch stub: url pathname -> rows | status number */
function stubFetch(routes) {
  const calls = [];
  globalThis.window = { location: { href: 'https://main--beaconhealthsystem--badvision.aem.page/news' } };
  globalThis.fetch = async (u) => {
    const url = new URL(u);
    calls.push(`${url.pathname}${url.searchParams.get('sheet') ? `?sheet=${url.searchParams.get('sheet')}` : ''}`);
    const route = routes[url.pathname];
    if (route === undefined || typeof route === 'number') {
      return { ok: false, status: route || 404, json: async () => ({}) };
    }
    const offset = Number(url.searchParams.get('offset') || 0);
    const limit = Number(url.searchParams.get('limit') || 1000);
    return {
      ok: true,
      status: 200,
      json: async () => ({
        total: route.length, offset, limit, data: route.slice(offset, offset + limit), ':type': 'sheet',
      }),
    };
  };
  return calls;
}

beforeEach(() => clearIndexCache());

const sources = indexSources(NEWS, 'www.beaconhealthsystem.org');

test('the live index wins when it has rows', async () => {
  const calls = stubFetch({ '/query-index.json': [{ path: '/news/a' }], '/news/news-index.json': [{ path: '/news/b' }] });
  const { rows, source } = await queryIndexWithFallback(sources, { sheet: 'news' });
  assert.deepEqual(rows, [{ path: '/news/a' }]);
  assert.equal(source, '/query-index.json');
  assert.deepEqual(calls, ['/query-index.json?sheet=news'], 'fallback not fetched');
});

test('a 404 index falls back to the sheet (sheet param only on the primary)', async () => {
  const calls = stubFetch({ '/news/news-index.json': [{ path: '/news/b' }, { path: '/news/c' }] });
  const { rows, source } = await queryIndexWithFallback(sources, { sheet: 'news' });
  assert.equal(rows.length, 2);
  assert.equal(source, '/news/news-index.json');
  assert.deepEqual(calls, ['/query-index.json?sheet=news', '/news/news-index.json']);
});

test('an empty index falls back to the sheet', async () => {
  stubFetch({ '/query-index.json': [], '/news/news-index.json': [{ path: '/news/b' }] });
  const { rows, source } = await queryIndexWithFallback(sources);
  assert.deepEqual(rows, [{ path: '/news/b' }]);
  assert.equal(source, '/news/news-index.json');
});

test('paged sheets are read completely', async () => {
  const many = Array.from({ length: 1234 }, (_, i) => ({ path: `/news/${i}` }));
  stubFetch({ '/news/news-index.json': many });
  const { rows } = await queryIndexWithFallback(sources, { chunk: 500 });
  assert.equal(rows.length, 1234);
});

test('everything empty gives no rows; everything failing throws', async () => {
  stubFetch({ '/query-index.json': [], '/news/news-index.json': 404 });
  assert.deepEqual(await queryIndexWithFallback(sources), { rows: [], source: '/query-index.json' });
  clearIndexCache();
  stubFetch({});
  await assert.rejects(() => queryIndexWithFallback(sources), /404/);
});

test('fallback: off reads only the live index', async () => {
  const calls = stubFetch({ '/news/news-index.json': [{ path: '/news/b' }] });
  await assert.rejects(() => queryIndexWithFallback(indexSources({ ...NEWS, fallback: 'off' }, 'x')));
  assert.deepEqual(calls, ['/query-index.json']);
});

test('event facets compare as slugs (archive slugs, binding locks, labels)', () => {
  const e = normaliseEvent({
    title: 'Class', startDate: '2027-01-07T10:00:00-05:00', category: 'Breastfeeding, ChildBirth Classes', venue: 'Elkhart Health & Aquatics',
  });
  assert.equal(facetKey('ChildBirth Classes'), 'childbirth-classes');
  assert.equal(facetKey('Elkhart Health &amp; Aquatics'), 'elkhart-health-aquatics');
  assert.ok(eventMatches(e, { facets: { category: ['childbirth-classes'] } }));
  assert.ok(eventMatches(e, { facets: { category: ['ChildBirth Classes'] } }));
  assert.ok(eventMatches(e, { facets: { venue: ['elkhart-health-aquatics'] } }));
  assert.ok(!eventMatches(e, { facets: { category: ['flu-clinic'] } }));
  assert.ok(eventMatches(normaliseEvent({ title: 'Flu', category: 'Flu Clinic' }), { facets: { category: ['flu-clinic'] } }));
});

test('matchOption selects the option a slug names', () => {
  const options = ['Breastfeeding', 'ChildBirth Classes', "Kollin's Crew"];
  assert.equal(matchOption(options, 'childbirth-classes'), 'ChildBirth Classes');
  assert.equal(matchOption(options, 'ChildBirth Classes'), 'ChildBirth Classes');
  assert.equal(matchOption(options, 'kollin-s-crew'), "Kollin's Crew");
  assert.equal(matchOption(options, 'unknown'), '');
  assert.equal(matchOption(options, ''), '');
});
