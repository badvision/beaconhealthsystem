/**
 * Block bus tests. Adapted from badvision/smb-eds-template (+ Beacon extensions below).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  createBlockBus,
  parseWiring,
  applyTransform,
  syncUrlState,
  pageBindings,
  pageWires,
  pageMatches,
  templateMatches,
  rowMatches,
  resolveMetaValues,
  normalizePagePath,
  pagePathFor,
  wiringUrls,
  fetchWiring,
  assignBlockIds,
  blockNameOf,
  isCancelRow,
} from '../scripts/block-bus.js';

const fixture = {
  ':version': 3,
  ':names': ['wires', 'bindings'],
  ':type': 'multi-sheet',
  wires: {
    total: 1,
    offset: 0,
    limit: 1,
    data: [
      {
        page: '/providers',
        sourceBlock: 'search-filter-1',
        sourcePort: 'filterState',
        targetBlock: 'records-list-1',
        targetPort: 'filterState',
        transform: 'passthrough',
        urlSync: 'q,specialty,location',
      },
    ],
  },
  bindings: {
    total: 2,
    offset: 0,
    limit: 2,
    data: [
      {
        page: '/providers',
        blockId: 'search-filter-1',
        dataSource: '/data/providers.json',
        facetColumns: 'specialty,location,accepting_new',
      },
      {
        page: '/providers',
        blockId: 'records-list-1',
        dataSource: '/data/providers.json',
        layout: 'cards',
        facetColumns: '',
      },
    ],
  },
};

test('parseWiring extracts wires and bindings', () => {
  const wiring = parseWiring(fixture);
  assert.equal(wiring.wires.length, 1);
  assert.equal(wiring.bindings.length, 2);
  assert.equal(wiring.wires[0].sourceBlock, 'search-filter-1');
  assert.equal(wiring.wires[0].targetBlock, 'records-list-1');
});

test('bus routes filterState from search-filter to records-list', async () => {
  const bus = createBlockBus({
    fetch: async () => ({ ok: true, json: async () => fixture }),
    location: { pathname: '/providers', search: '' },
    history: { replaceState: (s, t, u) => { globalThis.__url = u; } },
    hasDynamicBlocks: () => true,
  });
  bus.register('search-filter-1', 'search-filter', { inputs: [], outputs: ['filterState'] });
  bus.register('records-list-1', 'records-list', { inputs: ['filterState'], outputs: ['selectedItem'] });
  let got;
  bus.on('records-list-1', 'filterState', (v) => { got = v; });
  await bus.start();
  bus.emit('search-filter-1', 'filterState', { q: 'patel', facets: {} });
  assert.deepEqual(got, { q: 'patel', facets: {} });
});

test('applyTransform maps fields from value and record', () => {
  const out = applyTransform(
    { title: 'Dr X', record: { location: 'Downtown' } },
    'map:title->provider,location->office',
  );
  assert.equal(out.provider, 'Dr X');
  assert.equal(out.office, 'Downtown');
});

test('pageBindings returns current-page rows in sheet order with config intact', () => {
  const rows = pageBindings(fixture, '/providers');
  assert.deepEqual(rows.map((r) => r.blockId), ['search-filter-1', 'records-list-1']);
  assert.equal(rows[0].dataSource, '/data/providers.json');
  assert.equal(rows[0].facetColumns, 'specialty,location,accepting_new');
  assert.equal(rows[1].layout, 'cards');
});

test('pageBindings matches wildcard/blank pages, rejects other pages, tolerates no path', () => {
  const mixed = {
    wires: { data: [] },
    bindings: {
      data: [
        { page: '/other', blockId: 'other-1' },
        { page: '*', blockId: 'any-1' },
        { blockId: 'blank-1' },
      ],
    },
  };
  assert.deepEqual(pageBindings(mixed, '/providers').map((r) => r.blockId), ['any-1', 'blank-1']);
  assert.deepEqual(pageBindings(mixed, '/other').map((r) => r.blockId), ['other-1', 'any-1', 'blank-1']);
  assert.equal(pageBindings(fixture, '/index').length, 0);
  assert.equal(pageBindings(null, '/providers').length, 0);
  assert.deepEqual(pageBindings(fixture, '/providers?specialty=Dermatology').map((r) => r.blockId), ['search-filter-1', 'records-list-1']);
});

test('syncUrlState builds the query string', () => {
  const url = syncUrlState('', { q: 'a', facets: { specialty: ['x', 'y'] } }, 'q,specialty');
  const decoded = decodeURIComponent(url);
  assert.ok(decoded.includes('q=a'));
  assert.ok(decoded.includes('specialty=x,y'));
});

/* ======================= Beacon extensions ======================= */

test('pageMatches: exact, *, empty and prefix globs', () => {
  assert.equal(pageMatches('/neurological-care', '/neurological-care'), true);
  assert.equal(pageMatches('/neurological-care/', '/neurological-care?x=1#y'), true);
  assert.equal(pageMatches('/neurological-care', '/neurological'), false);
  assert.equal(pageMatches('*', '/anything'), true);
  assert.equal(pageMatches('', '/anything'), true);
  assert.equal(pageMatches(undefined, '/'), true);
  assert.equal(pageMatches('/news/*', '/news/2024/08/08/soaring-skyward'), true);
  assert.equal(pageMatches('/news/*', '/news/portfolio-page'), true);
  assert.equal(pageMatches('/news/*', '/news'), false, 'the glob covers pages below /news only');
  assert.equal(pageMatches('/news/*', '/newsletter'), false);
  assert.equal(pageMatches('/venue/*/events', '/venue/century-center/events'), true);
  assert.equal(pageMatches('/index', '/'), true, '/index and / are the same page');
  assert.equal(pageMatches('/', '/index'), true);
});

test('templateMatches: empty = any, case/space-insensitive, comma lists', () => {
  assert.equal(templateMatches('', 'news-article'), true);
  assert.equal(templateMatches('', ''), true);
  assert.equal(templateMatches('news-article', 'news-article'), true);
  assert.equal(templateMatches('News Article', 'news-article'), true);
  assert.equal(templateMatches('venue-detail, organizer-detail', 'organizer-detail'), true);
  assert.equal(templateMatches('news-article', 'content-page'), false);
  assert.equal(templateMatches('news-article', ''), false, 'a template row never matches a page without template');
});

test('rowMatches: page AND template must both match when both are set', () => {
  const row = { page: '/news/*', template: 'news-article' };
  assert.equal(rowMatches(row, { path: '/news/2024/x', template: 'news-article' }), true);
  assert.equal(rowMatches(row, { path: '/news/2024/x', template: 'content-page' }), false);
  assert.equal(rowMatches(row, { path: '/about-us', template: 'news-article' }), false);
  assert.equal(rowMatches({ template: 'news-article' }, { path: '/x', template: 'news-article' }), true);
  assert.equal(rowMatches({ page: '/x' }, '/x'), true, 'a bare path string still works');
});

test('pageBindings: template rows, globs, sheet order, most specific row wins per blockId', () => {
  const json = {
    bindings: {
      data: [
        { page: '*', blockId: 'site-notice-1' },
        {
          page: '/venue/*', template: 'venue-detail', blockId: 'event-list-1', venue: '{meta:venue}',
        },
        { page: '/news/*', template: 'news-article', blockId: 'article-list-1' },
        { page: '/venue/century-center', blockId: 'event-list-1', venue: 'Century Center' },
      ],
    },
  };
  const venue = pageBindings(json, { path: '/venue/memorial-hospital', template: 'venue-detail' });
  assert.deepEqual(venue.map((r) => r.blockId), ['site-notice-1', 'event-list-1']);
  assert.equal(venue[1].venue, '{meta:venue}');
  const century = pageBindings(json, { path: '/venue/century-center', template: 'venue-detail' });
  assert.deepEqual(century.map((r) => [r.blockId, r.venue]), [['site-notice-1', undefined], ['event-list-1', 'Century Center']]);
  assert.deepEqual(pageBindings(json, { path: '/news/a', template: 'news-article' }).map((r) => r.blockId), ['site-notice-1', 'article-list-1']);
  assert.deepEqual(pageBindings(json, { path: '/news/a', template: '' }).map((r) => r.blockId), ['site-notice-1']);
});

test('pageWires: globs and template scoping apply to wires too', () => {
  const json = {
    wires: {
      data: [
        { page: '/news/*', sourceBlock: 'news-filter-1', targetBlock: 'article-list-1' },
        { template: 'venue-detail', sourceBlock: 'header-1', targetBlock: 'event-list-1' },
      ],
    },
  };
  assert.equal(pageWires(json, { path: '/news/a' }).length, 1);
  assert.equal(pageWires(json, { path: '/venue/a', template: 'venue-detail' })[0].sourceBlock, 'header-1');
  assert.equal(pageWires(json, { path: '/venue/a' }).length, 0);
});

test('resolveMetaValues: {meta:name} → metadata value, empty when absent; matching columns untouched', () => {
  const meta = { venue: 'Century Center', organizer: '' };
  const row = {
    page: '/venue/{meta:x}',
    template: 'venue-detail',
    blockId: 'event-list-1',
    venue: '{meta:venue}',
    label: 'Events at {meta:venue} by {meta:organizer}{meta:missing}',
    limit: 10,
    fields: [{ name: '{meta:venue}' }],
  };
  const out = resolveMetaValues(row, (n) => meta[n]);
  assert.equal(out.venue, 'Century Center');
  assert.equal(out.label, 'Events at Century Center by ');
  assert.equal(out.page, '/venue/{meta:x}');
  assert.equal(out.limit, 10);
  assert.deepEqual(out.fields, [{ name: '{meta:venue}' }]);
  assert.equal(row.venue, '{meta:venue}', 'input row not mutated');
});

test('bus.binding resolves {meta:} and template rows from page metadata', async () => {
  const meta = { template: 'venue-detail', venue: 'Memorial Hospital' };
  const bus = createBlockBus({
    location: { pathname: '/venue/memorial-hospital', search: '' },
    history: { replaceState() {} },
    hasDynamicBlocks: () => true,
    getMetadata: (n) => meta[n] || '',
  });
  bus.register('event-list-1', 'event-list', { inputs: ['location'], outputs: [] });
  await bus.start({
    wiring: {
      bindings: {
        data: [{
          page: '/venue/*', template: 'venue-detail', blockId: 'event-list-1', venue: '{meta:venue}',
        }],
      },
    },
  });
  assert.equal(bus.binding('event-list-1').venue, 'Memorial Hospital');
});

test('path helpers: normalize, local /content prefix, wiring URLs per host', () => {
  assert.equal(normalizePagePath('/a/b/'), '/a/b');
  assert.equal(normalizePagePath('/a/index'), '/a');
  assert.equal(normalizePagePath('/index.plain.html'), '/');
  assert.equal(normalizePagePath('a?x'), '/a');
  assert.equal(pagePathFor('/content/news/x', 'localhost'), '/news/x');
  assert.equal(pagePathFor('/content/index', 'localhost'), '/');
  assert.equal(pagePathFor('/content/news/x', 'main--beaconhealthsystem--badvision.aem.page'), '/content/news/x');
  assert.equal(pagePathFor('/contentful', 'localhost'), '/contentful');
  assert.deepEqual(wiringUrls({ hostname: 'localhost' }), ['/content/config/wiring.json', '/config/wiring.json']);
  assert.deepEqual(wiringUrls({ hostname: '127.0.0.1' }), ['/content/config/wiring.json', '/config/wiring.json']);
  assert.deepEqual(wiringUrls({ hostname: 'www.beaconhealthsystem.org' }), ['/config/wiring.json']);
  assert.deepEqual(wiringUrls({}), ['/config/wiring.json']);
});

test('fetchWiring: local repo copy first, falls back, never rejects', async () => {
  const json = { wires: { data: [] }, bindings: { data: [] } };
  const seen = [];
  const ok = (u) => { seen.push(u); return { ok: true, json: async () => json }; };
  assert.equal(await fetchWiring({ fetch: async (u) => ok(u), location: { hostname: 'localhost' } }), json);
  assert.deepEqual(seen, ['/content/config/wiring.json']);
  seen.length = 0;
  const fallback = await fetchWiring({
    fetch: async (u) => (u.startsWith('/content/') ? (seen.push(u), { ok: false, status: 404 }) : ok(u)),
    location: { hostname: 'localhost' },
  });
  assert.equal(fallback, json);
  assert.deepEqual(seen, ['/content/config/wiring.json', '/config/wiring.json']);
  seen.length = 0;
  await fetchWiring({ fetch: async (u) => ok(u), location: { hostname: 'x.aem.live' } });
  assert.deepEqual(seen, ['/config/wiring.json']);
  assert.equal(await fetchWiring({ fetch: async () => { throw new Error('offline'); }, location: {} }), null);
  assert.equal(await fetchWiring({ fetch: async () => ({ ok: true, json: async () => { throw new SyntaxError('bad'); } }), location: {} }), null);
});

test('assignBlockIds: <name>-<n> per name in document order, skipping wiring-owned ids', () => {
  assert.deepEqual(assignBlockIds(['header', 'cards', 'cards', 'hero']), ['header-1', 'cards-1', 'cards-2', 'hero-1']);
  assert.deepEqual(assignBlockIds(['event-list', 'event-list'], ['event-list-1']), ['event-list-2', 'event-list-3']);
  assert.equal(blockNameOf('location-cards-12'), 'location-cards');
  assert.equal(blockNameOf('header'), 'header');
});

test('emits before the wiring applies are replayed when the bus starts (late wiring)', async () => {
  const bus = createBlockBus({ location: { pathname: '/', search: '' }, history: { replaceState() {} } });
  bus.register('header-1', 'header', { inputs: [], outputs: ['location'] });
  bus.register('location-cards-1', 'location-cards', { inputs: ['location'], outputs: [] });
  const got = [];
  bus.on('location-cards-1', 'location', (v) => got.push(v));
  bus.emit('header-1', 'location', { zip: '46601' }); // no wires yet
  assert.deepEqual(got, []);
  await bus.start({
    wiring: {
      wires: {
        data: [{
          page: '*', sourceBlock: 'header-1', sourcePort: 'location', targetBlock: 'location-cards-1', targetPort: 'location',
        }],
      },
    },
  });
  assert.deepEqual(got, [{ zip: '46601' }]);
});

test('a target that subscribes after delivery receives the latest value (state-like ports)', () => {
  const bus = createBlockBus({ location: { pathname: '/', search: '' }, history: { replaceState() {} } });
  bus.setWiring({
    wires: {
      data: [{
        sourceBlock: 'header-1', sourcePort: 'location', targetBlock: 'urgent-care-queue-1', targetPort: 'location',
      }],
    },
  });
  bus.emit('header-1', 'location', { zip: '46545' });
  let got;
  bus.on('urgent-care-queue-1', 'location', (v) => { got = v; });
  assert.deepEqual(got, { zip: '46545' });
});

test('onBinding fires immediately once wiring is set; start() with the same payload does not re-announce', async () => {
  const wiring = { bindings: { data: [{ page: '*', blockId: 'event-list-1', limit: '10' }] } };
  const bus = createBlockBus({ location: { pathname: '/events', search: '' }, history: { replaceState() {} } });
  bus.setWiring(wiring);
  const rows = [];
  bus.register('event-list-1', 'event-list', { inputs: [], outputs: [] });
  bus.onBinding('event-list-1', (row) => rows.push(row));
  assert.deepEqual(rows.map((r) => r.limit), ['10']);
  await bus.start({ wiring });
  assert.equal(rows.length, 1);
  bus.applyWiring({ bindings: { data: [{ blockId: 'event-list-1', limit: '20' }] } }); // Studio save
  assert.deepEqual(rows.map((r) => r.limit), ['10', '20']);
});

test('start({ wiring: null }) does nothing and never fetches', async () => {
  let fetched = 0;
  const bus = createBlockBus({
    fetch: async () => { fetched += 1; return { ok: true, json: async () => fixture }; },
    location: { pathname: '/providers', search: '' },
    history: { replaceState() {} },
    hasDynamicBlocks: () => true,
  });
  await bus.start({ wiring: null });
  assert.equal(fetched, 0);
  assert.equal(bus.wiring, null);
});

test('a page without dynamic blocks does not fetch when no wiring is passed', async () => {
  let fetched = 0;
  const bus = createBlockBus({
    fetch: async () => { fetched += 1; return null; },
    location: { pathname: '/', search: '' },
    hasDynamicBlocks: () => false,
  });
  await bus.start();
  assert.equal(fetched, 0);
});

test('urlSync emptying every managed param leaves a clean URL (no dangling "?")', async () => {
  let url;
  const bus = createBlockBus({
    location: { pathname: '/providers', search: '?q=old', hash: '' },
    history: { replaceState: (s, t, u) => { url = u; } },
  });
  bus.register('search-filter-1', 'search-filter', { inputs: [], outputs: ['filterState'] });
  bus.setWiring(fixture);
  bus.emit('search-filter-1', 'filterState', { q: '', facets: {} });
  assert.equal(url, '/providers');
});

/* ---------------- Beacon (Phase C): placement off cancels a general row ---------------- */

test('isCancelRow: placement / insertAfter off, none or skip (any case)', () => {
  assert.equal(isCancelRow({ placement: 'off' }), true);
  assert.equal(isCancelRow({ placement: ' OFF ' }), true);
  assert.equal(isCancelRow({ placement: 'none' }), true);
  assert.equal(isCancelRow({ insertAfter: 'skip' }), true);
  assert.equal(isCancelRow({ placement: 'end' }), false);
  assert.equal(isCancelRow({ placement: '' }), false);
  assert.equal(isCancelRow({ placement: 'before:pale-blue', insertAfter: 'off' }), false);
  assert.equal(isCancelRow(null), false);
});

test('pageBindings: a more specific cancel row removes the block of a template/glob row', () => {
  const json = {
    ':names': ['wires', 'bindings'],
    wires: { data: [] },
    bindings: {
      data: [
        {
          page: '', template: 'content-page, news-article', blockId: 'article-list-1', placement: 'before:pale-blue', pageSize: '6',
        },
        {
          page: '/library', template: '', blockId: 'article-list-1', placement: 'off',
        },
        {
          page: '/venue/*', template: '', blockId: 'event-list-1', placement: 'end',
        },
        {
          page: '/venue/39994', template: '', blockId: 'event-list-1', placement: 'off',
        },
        {
          page: '/series/*', template: '', blockId: 'article-list-1', placement: 'off',
        },
      ],
    },
  };
  const ids = (ctx) => pageBindings(json, ctx).map((r) => r.blockId);
  assert.deepEqual(ids({ path: '/about', template: 'content-page' }), ['article-list-1']);
  assert.deepEqual(ids({ path: '/library', template: 'content-page' }), []);
  assert.deepEqual(ids({ path: '/series/x', template: 'content-page' }), []);
  assert.deepEqual(ids({ path: '/venue/a', template: 'venue-detail' }), ['event-list-1']);
  assert.deepEqual(ids({ path: '/venue/39994', template: 'venue-detail' }), []);
  // a cancel row that loses (less specific) changes nothing
  const lose = { bindings: { data: [{ page: '*', blockId: 'x-1', placement: 'off' }, { page: '/a', blockId: 'x-1', placement: 'end' }] } };
  assert.deepEqual(pageBindings(lose, '/a').map((r) => r.placement), ['end']);
  assert.deepEqual(pageBindings(lose, '/b'), []);
});

test('bus.binding is null for a cancelled block', () => {
  const json = { bindings: { data: [{ page: '*', blockId: 'a-1', placement: 'end' }, { page: '/x', blockId: 'a-1', placement: 'off' }] } };
  const bus = createBlockBus({ location: { pathname: '/x', search: '', hash: '' }, getMetadata: () => '' });
  bus.setWiring(json);
  assert.equal(bus.binding('a-1'), null);
});
