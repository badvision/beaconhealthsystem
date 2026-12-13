/**
 * Wiring Studio palette + saver tests. Adapted from badvision/smb-eds-template.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  createWiringSaver, parsePaletteUrl, saveWiring, WiringConflictError,
} from '../tools/sidekick/wiring/wiring-studio.js';
import { loadPalette } from '../tools/sidekick/wiring/wiring-palette.js';

const origin = 'https://main--beaconhealthsystem--badvision.aem.page';
const palette = new URL('/tools/sidekick/wiring/index.html', origin);
palette.search = new URLSearchParams({
  theme: 'dark',
  ref: 'main',
  repo: 'beaconhealthsystem',
  owner: 'badvision',
  referrer: 'https://da.live/edit#/badvision/beaconhealthsystem/providers',
});
// A Beacon-shaped wiring sheet: a template row for venue pages + page rows.
const wiring = {
  ':version': 3,
  ':names': ['wires', 'bindings'],
  ':type': 'multi-sheet',
  wires: {
    total: 1,
    offset: 0,
    limit: 1,
    data: [{
      page: '/events',
      sourceBlock: 'event-filter-1',
      sourcePort: 'filterState',
      targetBlock: 'event-list-1',
      targetPort: 'filterState',
      transform: 'passthrough',
      urlSync: 'q',
    }],
  },
  bindings: {
    total: 3,
    offset: 0,
    limit: 3,
    data: [
      { page: '/events', blockId: 'event-filter-1', placement: 'after:breadcrumbs' },
      { page: '/events', blockId: 'event-list-1', limit: '10' },
      {
        page: '/venue/*', template: 'venue-detail', blockId: 'event-list-1', venue: '{meta:venue}',
      },
    ],
  },
};

const PORTS = {
  'event-filter': { inputs: [], outputs: ['filterState'] },
  'event-list': { inputs: ['filterState'], outputs: [] },
  header: { inputs: [], outputs: ['location', 'searchQuery'] },
  'location-cards': { inputs: ['location'], outputs: [] },
};
const loadBlock = async (name) => (PORTS[name] ? { wiringPorts: PORTS[name] } : {});

const pageHtml = (template, blocks) => `<html><head><meta name="template" content="${template}"></head>
<body><header></header><main><div>${blocks.map((b) => `<div class="${b}"><div><div>x</div></div></div>`).join('')}
<div class="section-metadata"><div><div>style</div><div>pale-blue</div></div></div></div></main></body></html>`;

for (const route of ['/edit', '/canvas']) {
  test(`Sidekick ${route} referrer resolves the page key rather than the DA route`, () => {
    const url = new URL(palette);
    url.searchParams.set('referrer', `https://da.live${route}#/badvision/beaconhealthsystem/locations/providers.html?selection=2`);
    assert.equal(parsePaletteUrl(url).docPath, '/locations/providers');
  });
}

test('loads the events graph from preview bindings + page blocks without authoring APIs', async () => {
  const preview = structuredClone(wiring);
  preview.bindings.data.push({ page: '/other', blockId: 'cards-1' });
  const url = new URL(palette);
  url.searchParams.set('referrer', 'https://da.live/edit#/badvision/beaconhealthsystem/events');
  const seen = [];
  const { blocks } = await loadPalette(url, async (u) => {
    seen.push(String(u));
    if (String(u).endsWith('/config/wiring.json')) return Response.json(preview);
    return new Response(pageHtml('event-calendar', ['breadcrumbs', 'hero', 'location-cards']));
  }, { loadBlock });
  assert.equal(seen[0], `${origin}/config/wiring.json`);
  assert.equal(seen[1], `${origin}/events`);
  // bound blocks first (sheet order), then authored blocks that declare ports, in document order
  assert.deepEqual(blocks.map(({ id, ports }) => [id, ports.inputs, ports.outputs]), [
    ['event-filter-1', [], ['filterState']],
    ['event-list-1', ['filterState'], []],
    ['header-1', [], ['location', 'searchQuery']],
    ['location-cards-1', ['location'], []],
  ]);
});

test('palette scopes template rows by the page template metadata', async () => {
  const url = new URL(palette);
  url.searchParams.set('referrer', 'https://da.live/edit#/badvision/beaconhealthsystem/venue/century-center');
  const fetchFor = (template) => async (u) => (String(u).endsWith('/config/wiring.json')
    ? Response.json(wiring) : new Response(pageHtml(template, ['breadcrumbs'])));
  const venue = await loadPalette(url, fetchFor('venue-detail'), { loadBlock });
  assert.deepEqual(venue.blocks.map((b) => b.id), ['event-list-1', 'header-1']);
  assert.equal(venue.template, 'venue-detail');
  const other = await loadPalette(url, fetchFor('content-page'), { loadBlock });
  assert.deepEqual(other.blocks.map((b) => b.id), ['header-1']);
});

test('localhost palette reads the repo wiring copy and drops the /content prefix', async () => {
  const url = new URL('http://localhost:3000/tools/sidekick/wiring/index.html');
  url.searchParams.set('referrer', 'http://localhost:3000/content/events#wiring-overlay');
  const seen = [];
  const { ctx, blocks } = await loadPalette(url, async (u) => {
    seen.push(new URL(u).pathname);
    if (String(u).endsWith('wiring.json')) return Response.json(wiring);
    return new Response(pageHtml('event-calendar', []));
  }, { loadBlock });
  assert.equal(ctx.docPath, '/events');
  assert.deepEqual(seen, ['/content/config/wiring.json', '/events']);
  assert.deepEqual(blocks.map((b) => b.id), ['event-filter-1', 'event-list-1', 'header-1']);
});

test('a missing preview wiring sheet is an error, not an empty editable graph', async () => {
  await assert.rejects(loadPalette(palette, async () => new Response(null, { status: 404 }), { loadBlock }), /config\/wiring\.json.*404/);
});

test('an unavailable author token prevents source reads, writes and preview', async () => {
  const calls = [];
  const save = createWiringSaver({
    async getToken() { throw new Error('Author sign-in unavailable in this palette'); },
    async detect() { calls.push('detect'); },
    async loadWiring() { calls.push('read'); },
    async saveWiring() { calls.push('write'); },
  }, wiring);
  await assert.rejects(save(wiring), /Author sign-in unavailable/);
  assert.deepEqual(calls, []);
});

test('a newer source than the preview is rebased onto instead of blocking the write', async () => {
  const remote = structuredClone(wiring);
  remote.wires.data[0].transform = 'map:another->value';
  const writes = [];
  const save = createWiringSaver({
    async getToken() { return 'author'; },
    async detect() {},
    async loadWiring() { return { exists: true, json: remote, lastModified: null }; },
    async saveWiring(json) { writes.push(json); },
  }, wiring);
  const edited = structuredClone(wiring);
  edited.bindings.data[0].limit = '3';
  await save(edited);
  assert.equal(writes.length, 1);
  // the author's edit lands on top of the drifted source...
  assert.equal(writes[0].bindings.data[0].limit, '3');
  // ...and the source-side change survives the stale baseline.
  assert.equal(writes[0].wires.data[0].transform, 'map:another->value');
  // force still overwrites the source verbatim.
  await save(wiring, { force: true });
  assert.deepEqual(writes[1], wiring);
});

test('a missing DA source conflicts before writing, unless the author confirms recreate', async () => {
  const writes = [];
  const save = createWiringSaver({
    async getToken() { return 'author'; },
    async detect() {},
    async loadWiring() { return { exists: false, json: null, lastModified: null }; },
    async saveWiring(json) { writes.push(json); },
  }, wiring);
  await assert.rejects(save(wiring), WiringConflictError);
  assert.deepEqual(writes, []);
  await save(wiring, { force: true });
  assert.deepEqual(writes, [wiring]);
});

test('key order differences between DA source and preview do not cause a false conflict', async () => {
  const remote = Object.fromEntries(Object.entries(wiring).reverse());
  let baseline;
  const save = createWiringSaver({
    async getToken() { return 'author'; },
    async detect() {},
    async loadWiring() { return { exists: true, json: remote, lastModified: 123 }; },
    async saveWiring(_, options) { baseline = options.baseLastModified; },
  }, wiring);
  await save(wiring);
  assert.equal(baseline, 123);
});

test('a rejected write preserves the saved baseline and propagates the permission error', async () => {
  let remote = wiring;
  let forbidden = false;
  const save = createWiringSaver({
    async getToken() { return 'author'; },
    async detect() {},
    async loadWiring() { return { exists: true, json: remote, lastModified: null }; },
    async saveWiring(json) {
      if (forbidden) throw new Error('wiring POST failed: 403');
      remote = json;
    },
  }, wiring);
  const first = structuredClone(wiring);
  first.wires.data[0].transform = 'map:title->first';
  await save(first);
  const second = structuredClone(first);
  second.wires.data[0].transform = 'map:title->second';
  forbidden = true;
  await assert.rejects(save(second), /wiring POST failed: 403/);
  forbidden = false;
  await save(second);
  assert.deepEqual(remote, second);
});

test('a source deleted after the baseline read is not recreated without confirmation', async () => {
  const methods = [];
  await assert.rejects(saveWiring(
    { backend: 'hlx5', org: 'badvision', site: 'beaconhealthsystem' },
    wiring,
    async (_, { method }) => {
      methods.push(method);
      return new Response(null, { status: 404 });
    },
    async () => 'author',
    { baseLastModified: 123 },
  ), WiringConflictError);
  assert.deepEqual(methods, ['HEAD']);
});
