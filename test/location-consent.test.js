/**
 * Location (scripts/location.js) and consent (scripts/consent.js) on the block bus,
 * plus the Beacon bus extensions they rely on (urlState, wiresFrom/To, whenStarted).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  cleanZip, zipOf, zipFromText, zipDistance, sortByZip, readStoredZip, storeZip, LOCATION_STORAGE_KEY,
} from '../scripts/location.js';
import {
  readConsent, embedCategory, consentAllows, publishConsent, consentGate, CONSENT_SOURCE_ID,
} from '../scripts/consent.js';
import { createBlockBus } from '../scripts/block-bus.js';
import { parseSubscribeLinks } from '../blocks/event-filter/event-filter.js';
import { searchTarget } from '../blocks/search-box/search-box.js';
import { statusText } from '../blocks/search-results/search-results.js';

const busFor = (search = '', wires = []) => {
  const bus = createBlockBus({
    location: { pathname: '/p', search, hostname: 'localhost' },
    history: { replaceState() {} },
    getMetadata: () => '',
  });
  bus.setWiring({ wires: { data: wires }, bindings: { data: [] } });
  return bus;
};

test('ZIP parsing: wire values, addresses, maps links, glued text', () => {
  assert.equal(cleanZip(' 46514 '), '46514');
  assert.equal(cleanZip('4651'), '');
  assert.equal(zipOf({ zip: '46601' }), '46601');
  assert.equal(zipOf({ postalCode: '49010' }), '49010');
  assert.equal(zipOf('46530'), '46530');
  assert.equal(zipOf(null), '');
  assert.equal(zipFromText('555 Linn St Allegan, MI, 49010Learn More'), '49010');
  assert.equal(zipFromText('https://www.google.com/maps/place/1815%20E.%20Ireland%20Road,%20South%20Bend,%20IN%2046614,%20USA'), '46614');
  assert.equal(zipFromText('10075 Main St, Elkhart, IN 46514-1234'), '46514');
  assert.equal(zipFromText('Call 5742966444'), '', 'a phone number is not a ZIP');
  assert.equal(zipFromText(''), '');
});

test('ZIP proximity ordering: same ZIP, same sectional centre, numeric; stable; no ZIP keeps order', () => {
  assert.equal(zipDistance('46514', '46514'), 0);
  assert.ok(zipDistance('46514', '46530') < zipDistance('46514', '49010'));
  assert.equal(zipDistance('46514', ''), Number.POSITIVE_INFINITY);
  const items = [{ n: 'Allegan', z: '49010' }, { n: 'unknown', z: '' }, { n: 'Granger', z: '46530' }, { n: 'Elkhart', z: '46514' }, { n: 'Elkhart 2', z: '46514' }];
  assert.deepEqual(sortByZip(items, '46514', (i) => i.z).map((i) => i.n), ['Elkhart', 'Elkhart 2', 'Granger', 'Allegan', 'unknown']);
  assert.deepEqual(sortByZip(items, '', (i) => i.z), items);
});

test('ZIP persistence is state (localStorage key beacon-location-zip), failures are silent', () => {
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) };
  storeZip('46601', LOCATION_STORAGE_KEY, storage);
  assert.equal(store.get('beacon-location-zip'), '46601');
  assert.equal(readStoredZip(LOCATION_STORAGE_KEY, storage), '46601');
  storeZip('', LOCATION_STORAGE_KEY, storage);
  assert.equal(readStoredZip(LOCATION_STORAGE_KEY, storage), '');
  const broken = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  assert.equal(readStoredZip(LOCATION_STORAGE_KEY, broken), '');
  assert.doesNotThrow(() => storeZip('46601', LOCATION_STORAGE_KEY, broken));
});

test('consent state from the stand-in consent check: default is not a decision', () => {
  assert.deepEqual(readConsent(''), {
    consented: false, decided: false, categories: ['functional'], source: 'default',
  });
  assert.deepEqual(readConsent('?consent=accept').categories, ['functional', 'analytics', 'marketing']);
  assert.equal(readConsent('?consent=accept').consented, true);
  assert.deepEqual(readConsent('?consent=decline'), {
    consented: false, decided: true, categories: ['functional'], source: 'query',
  });
  assert.deepEqual(readConsent('?consent=marketing,bogus').categories, ['functional', 'marketing']);
});

test('embed categories: video/social/fundraising/Google Docs are marketing, maps and others functional', () => {
  ['https://www.youtube.com/watch?v=x', 'https://youtu.be/x', 'https://www.youtube-nocookie.com/embed/x', 'https://player.vimeo.com/video/1',
    'https://www.facebook.com/plugins/video.php', 'https://bbox.blackbaudhosting.com/webforms/bbox-min.js#form=1', 'https://host.nxt.blackbaud.com/donor-form',
    'https://docs.google.com/spreadsheets/d/x'].forEach((u) => assert.equal(embedCategory(u), 'marketing', u));
  ['https://maps.google.com/maps?q=x&output=embed', 'https://www.google.com/maps/embed?pb=1', 'https://forms.office.com/x', '/forms/local', 'not a url']
    .forEach((u) => assert.equal(embedCategory(u), 'functional', u));
});

test('consentAllows: functional always, no decision loads as before, else the category must be consented', () => {
  assert.ok(consentAllows(undefined, 'marketing'));
  assert.ok(consentAllows(readConsent(''), 'marketing'));
  assert.ok(!consentAllows(readConsent('?consent=decline'), 'marketing'));
  assert.ok(consentAllows(readConsent('?consent=decline'), 'functional'));
  assert.ok(consentAllows(readConsent('?consent=marketing'), 'marketing'));
  assert.ok(!consentAllows(readConsent('?consent=marketing'), 'analytics'));
});

test('publishConsent registers consent-1 and emits consentState along its wires, once per change', () => {
  const bus = busFor('', [{
    sourceBlock: CONSENT_SOURCE_ID, sourcePort: 'consentState', targetBlock: 'embed-video-1', targetPort: 'consentState',
  }]);
  const seen = [];
  bus.on('embed-video-1', 'consentState', (v) => seen.push(v.decided));
  publishConsent(bus, readConsent('?consent=decline'));
  publishConsent(bus, readConsent('?consent=decline'));
  publishConsent(bus, readConsent('?consent=accept'));
  assert.deepEqual(bus.blocks[CONSENT_SOURCE_ID].ports, { inputs: [], outputs: ['consentState'] });
  assert.deepEqual(seen, [true, true]);
  assert.equal(bus.lastValue('embed-video-1', 'consentState').consented, true);
});

/** Minimal frame fake for the gate's placeholder. */
function fakeFrame() {
  const make = (tag) => {
    const node = {
      tag,
      children: [],
      className: '',
      textContent: '',
      listeners: {},
      append(...c) { node.children.push(...c); },
      addEventListener(t, fn) { node.listeners[t] = fn; },
    };
    return node;
  };
  const frame = make('div');
  frame.ownerDocument = { createElement: make };
  frame.replaceChildren = (...c) => { frame.children = c; };
  frame.querySelector = (sel) => (sel === '.consent-placeholder'
    ? frame.children.find((c) => c.className === 'consent-placeholder') || null : null);
  return frame;
}

const handleOf = (bus, id) => ({ bus, on: (port, fn) => bus.on(id, port, fn) });

test('consentGate: a decline shows the placeholder; "Load content" or a later consent loads once', () => {
  const bus = busFor();
  const frame = fakeFrame();
  let loads = 0;
  bus.deliver('embed-video-1', 'consentState', readConsent('?consent=decline'));
  const gate = consentGate({
    wire: handleOf(bus, 'embed-video-1'), frame, url: 'https://youtu.be/abc', label: 'Video', load: () => { loads += 1; },
  });
  assert.equal(gate.category, 'marketing');
  gate.request();
  assert.equal(loads, 0);
  const placeholder = frame.querySelector('.consent-placeholder');
  assert.ok(placeholder, 'placeholder rendered');
  const button = placeholder.children.find((c) => c.tag === 'button');
  assert.equal(button.textContent, 'Load content');
  button.listeners.click();
  assert.equal(loads, 1);
  bus.deliver('embed-video-1', 'consentState', readConsent('?consent=accept'));
  assert.equal(loads, 1, 'loads at most once');

  const later = fakeFrame();
  let laterLoads = 0;
  const gate2 = consentGate({
    wire: handleOf(bus, 'embed-video-2'), frame: later, url: 'https://youtu.be/abc', load: () => { laterLoads += 1; },
  });
  bus.deliver('embed-video-2', 'consentState', readConsent('?consent=decline'));
  gate2.request();
  assert.equal(laterLoads, 0);
  bus.deliver('embed-video-2', 'consentState', readConsent('?consent=marketing'));
  assert.equal(laterLoads, 1);
});

test('consentGate: functional embeds and "no decision" load as before (after the bus started)', async () => {
  const bus = busFor();
  let functional = 0;
  consentGate({
    wire: handleOf(bus, 'embed-form-1'), frame: fakeFrame(), url: 'https://maps.google.com/maps?q=x', load: () => { functional += 1; },
  }).request();
  assert.equal(functional, 1);
  let marketing = 0;
  consentGate({
    wire: handleOf(bus, 'embed-video-3'), frame: fakeFrame(), url: 'https://youtu.be/x', load: () => { marketing += 1; },
  }).request();
  assert.equal(marketing, 0, 'waits for the bus before deciding');
  await bus.start({ wiring: { wires: { data: [] }, bindings: { data: [] } } });
  await new Promise((resolve) => { setTimeout(resolve, 0); });
  assert.equal(marketing, 1, 'no consentState wired → loads as before');
});

test('bus extensions: urlState reader replaces the default hydrate, wiresFrom/wiresTo, whenStarted', async () => {
  const wires = [{
    sourceBlock: 'news-filter-1', sourcePort: 'filterState', targetBlock: 'article-list-1', targetPort: 'filterState', urlSync: 'q,category,page',
  }];
  const bus = busFor('?s=flu&paged=2', wires);
  const got = [];
  bus.on('article-list-1', 'filterState', (v) => got.push(v));
  bus.register('news-filter-1', 'news-filter', { inputs: ['pageChange'], outputs: ['filterState'] });
  bus.urlState('news-filter-1', (params) => ({ q: params.get('s'), facets: {}, page: Number(params.get('paged')) }));
  assert.equal(bus.wiresFrom('news-filter-1', 'filterState').length, 1);
  assert.equal(bus.wiresTo('article-list-1').length, 1);
  assert.equal(bus.wiresFrom('article-list-1').length, 0);
  let started = false;
  bus.whenStarted().then(() => { started = true; });
  await bus.start({ wiring: bus.wiring });
  assert.equal(bus.started, true);
  assert.deepEqual(got.at(-1), { q: 'flu', facets: {}, page: 2 });
  await new Promise((resolve) => { setTimeout(resolve, 0); });
  assert.ok(started);
  // registering a reader after start hydrates at once
  bus.urlState('news-filter-1', () => ({ q: 'again', facets: {} }));
  assert.equal(got.at(-1).q, 'again');
});

test('block helpers: subscribe links, search target, results status', () => {
  assert.deepEqual(parseSubscribeLinks('Google Calendar|https://calendar.google.com/x; iCalendar|webcal://example.org/ical\nnot a link'), [
    { label: 'Google Calendar', url: 'https://calendar.google.com/x' },
    { label: 'iCalendar', url: 'webcal://example.org/ical' },
  ]);
  assert.deepEqual(parseSubscribeLinks('[{"label":"Outlook","url":"https://outlook.live.com/x"}]'), [{ label: 'Outlook', url: 'https://outlook.live.com/x' }]);
  assert.deepEqual(parseSubscribeLinks(''), []);
  const here = 'https://www.beaconhealthsystem.org/search?q=old';
  assert.equal(searchTarget('', 'x', here), null);
  assert.equal(searchTarget('/search', 'x', here), null, 'the results page is this page');
  assert.equal(searchTarget('/find', 'heart care', here), 'https://www.beaconhealthsystem.org/find?q=heart+care');
  assert.equal(searchTarget('https://search.beaconhealthsystem.org/', 'heart', here), 'https://search.beaconhealthsystem.org/?query=heart');
  const labels = { empty: 'No results for "{query}".', count: '{count} results for "{query}"' };
  assert.equal(statusText(labels, { q: '', total: 0, count: 0 }), '');
  assert.equal(statusText(labels, { q: 'flu', total: 0, count: 0 }), 'No results for "flu".');
  assert.equal(statusText(labels, { q: 'flu', total: 42, count: 20 }), '42 results for "flu"');
});
