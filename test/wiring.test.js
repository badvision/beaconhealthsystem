/**
 * Beacon page glue (scripts/wiring.js): wiring blocks instantiated as real EDS
 * blocks (own sections, placement anchors, config rows), authored-block ids,
 * the authored-block registration sweep and the Sidekick toggle.
 * Adapted from badvision/smb-eds-template (test/scripts.test.js) — the
 * template's `insertAfter` cases are kept, on a small DOM fake.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  instantiateWiringBlocks,
  resolvePlacement,
  sectionStyleList,
  buildWiringBlock,
  assignWiringIds,
  wiringIdOf,
  registerWiringBlock,
  registerAuthoredBlocks,
  listenForWiringToggle,
  placementOf,
  wiringHandle,
  resetWiringHandles,
  dedupeBindingRows,
  bindingRole,
  authoredRoles,
  describeAuthoredBlock,
  authoredBlocksIn,
  dedupeDisabled,
} from '../scripts/wiring.js';
import { createBlockBus } from '../scripts/block-bus.js';

/* ------------------------------ tiny DOM fake ------------------------------ */

function matchesSimple(el, sel) {
  const re = /([.#[]?)([^.#[\]=]+)(?:="([^"]*)")?\]?/g;
  let m = re.exec(sel);
  let ok = true;
  while (m && m[0]) {
    const [, kind, name, value] = m;
    if (kind === '.') ok = ok && el.classList.contains(name);
    else if (kind === '[') ok = ok && el.hasAttribute(name) && (value === undefined || el.getAttribute(name) === value);
    else if (!kind) ok = ok && el.tagName === name.toUpperCase();
    m = re.exec(sel);
  }
  return ok;
}

function matches(el, selector, scope) {
  return selector.split(',').map((s) => s.trim()).some((sel) => {
    const parts = sel.split('>').map((s) => s.trim());
    if (parts[0] === ':scope') return parts.length === 2 && el.parentElement === scope && matchesSimple(el, parts[1]);
    // descendant chains of one level ("div.section > div > div") are not needed here
    return matchesSimple(el, parts[parts.length - 1]);
  });
}

class FakeElement {
  constructor(tag, doc) {
    this.tagName = tag.toUpperCase();
    this.ownerDocument = doc;
    this.children = [];
    this.parentElement = null;
    this.attrs = {};
    this.text = '';
    this.style = {};
    const el = this;
    this.classList = {
      list: [],
      add(...c) { c.forEach((x) => { if (!this.list.includes(x)) this.list.push(x); }); },
      remove(...c) { this.list = this.list.filter((x) => !c.includes(x)); },
      contains(c) { return this.list.includes(c); },
      [Symbol.iterator]() { return this.list[Symbol.iterator](); },
    };
    this.dataset = new Proxy({}, {
      get: (_, k) => el.getAttribute(`data-${String(k).replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`) ?? undefined,
      set: (_, k, v) => { el.setAttribute(`data-${String(k).replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`, v); return true; },
    });
  }

  get className() { return this.classList.list.join(' '); }

  set className(v) { this.classList.list = String(v).split(/\s+/).filter(Boolean); }

  get firstElementChild() { return this.children[0] || null; }

  get textContent() { return this.text + this.children.map((c) => c.textContent).join(''); }

  set textContent(v) { this.text = String(v); this.children = []; }

  setAttribute(k, v) { if (k === 'class') this.className = v; else this.attrs[k] = String(v); }

  getAttribute(k) { return k === 'class' ? this.className : (k in this.attrs ? this.attrs[k] : null); }

  hasAttribute(k) { return k === 'class' ? !!this.className : k in this.attrs; }

  detach() {
    if (this.parentElement) {
      const sibs = this.parentElement.children;
      sibs.splice(sibs.indexOf(this), 1);
      this.parentElement = null;
    }
  }

  append(...nodes) {
    nodes.forEach((n) => { n.detach(); n.parentElement = this; this.children.push(n); });
  }

  before(node) {
    node.detach();
    const sibs = this.parentElement.children;
    sibs.splice(sibs.indexOf(this), 0, node);
    node.parentElement = this.parentElement;
  }

  after(node) {
    node.detach();
    const sibs = this.parentElement.children;
    sibs.splice(sibs.indexOf(this) + 1, 0, node);
    node.parentElement = this.parentElement;
  }

  replaceWith(node) { this.before(node); this.detach(); }

  descendants() { return this.children.flatMap((c) => [c, ...c.descendants()]); }

  querySelectorAll(sel) { return this.descendants().filter((d) => matches(d, sel, this)); }

  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
}

function fakeDocument() {
  const doc = {
    createElement: (tag) => new FakeElement(tag, doc),
    addEventListener() {},
  };
  doc.body = doc.createElement('body');
  doc.querySelectorAll = (sel) => doc.body.querySelectorAll(sel);
  doc.querySelector = (sel) => doc.body.querySelector(sel);
  return doc;
}

/** Authored section `<div>` with an optional section-metadata style + blocks/labels. */
function section(doc, label, { style, blocks = [] } = {}) {
  const s = doc.createElement('div');
  s.setAttribute('data-authored', label);
  blocks.forEach((name) => { const b = doc.createElement('div'); b.className = name; s.append(b); });
  if (style) {
    const meta = doc.createElement('div');
    meta.className = 'section-metadata';
    const row = doc.createElement('div');
    const k = doc.createElement('div'); k.textContent = 'Style';
    const v = doc.createElement('div'); v.textContent = style;
    row.append(k, v);
    meta.append(row);
    s.append(meta);
  }
  return s;
}

function page(labels) {
  const doc = fakeDocument();
  const main = doc.createElement('main');
  doc.body.append(main);
  labels.forEach((l) => main.append(typeof l === 'string' ? section(doc, l) : section(doc, l.label, l)));
  return { doc, main, authored: [...main.children] };
}

/** <main> child order: authored labels, wiring sections as [ids]. */
function order(main) {
  return main.children.map((s) => s.getAttribute('data-authored')
    || `[${s.querySelectorAll('[data-wiring-block-id]').map((b) => b.getAttribute('data-wiring-block-id')).join(',')}]`);
}

const wiringOf = (rows) => ({ bindings: { data: rows } });

function run(labels, rows, opts = {}) {
  const p = page(labels);
  const result = instantiateWiringBlocks(p.main, wiringOf(rows), {
    document: p.doc,
    location: { pathname: opts.path || '/p', hostname: opts.hostname || 'main--beaconhealthsystem--badvision.aem.page' },
    getMetadata: (n) => (opts.meta || {})[n] || '',
    authored: p.authored,
    ...opts.deps,
  });
  return { ...p, result };
}

/* ---------------------------------- tests ---------------------------------- */

test('default placement: one new section per row group, appended after the authored sections', () => {
  const { main, result } = run(['intro', 'related'], [
    { page: '/p', blockId: 'event-filter-1' },
    { page: '/p', blockId: 'event-list-1' },
  ]);
  assert.deepEqual(order(main), ['intro', 'related', '[event-filter-1,event-list-1]']);
  assert.equal(result.sections.length, 1);
  assert.deepEqual(result.blocks.map((b) => b.className), ['event-filter', 'event-list']);
});

test('insertAfter k (template semantics): after authored child k, sharing an index keeps sheet order', () => {
  const { main } = run(['intro', 'appointment'], [
    { page: '/p', blockId: 'records-list-1', insertAfter: 1 },
    { page: '/p', blockId: 'search-filter-1', insertAfter: 0 },
    {
      page: '/p', blockId: 'alpha-1', insertAfter: '0', section: 'light-gray',
    },
  ]);
  assert.deepEqual(order(main), ['intro', '[search-filter-1]', '[alpha-1]', 'appointment', '[records-list-1]']);
});

test('absent, "end", empty, negative, fractional, word or out-of-range placement → end', () => {
  const { main } = run(['intro'], [
    { page: '/p', blockId: 'a-1' },
    {
      page: '/p', blockId: 'b-1', insertAfter: 'end', section: 's1',
    },
    {
      page: '/p', blockId: 'c-1', insertAfter: -1, section: 's2',
    },
    {
      page: '/p', blockId: 'd-1', insertAfter: 99, section: 's3',
    },
    {
      page: '/p', blockId: 'e-1', insertAfter: 0.5, section: 's4',
    },
    {
      page: '/p', blockId: 'f-1', placement: 'middle', section: 's5',
    },
  ]);
  assert.deepEqual(order(main), ['intro', '[a-1]', '[b-1]', '[c-1]', '[d-1]', '[e-1]', '[f-1]']);
});

test('start / before:<style> / after:<style> anchors resolve against section-metadata styles', () => {
  const labels = ['notice', { label: 'breadcrumbs', blocks: ['breadcrumbs'] }, 'body', { label: 'related', style: 'Pale Blue' }];
  const { main } = run(labels, [
    { page: '/p', blockId: 'site-search-1', placement: 'start' },
    { page: '/p', blockId: 'article-list-1', placement: 'before:pale-blue' },
    { page: '/p', blockId: 'news-filter-1', placement: 'after:breadcrumbs-container' },
    { page: '/p', blockId: 'tail-1', placement: 'after:pale-blue' },
    { page: '/p', blockId: 'missing-1', placement: 'before:no-such-style' },
  ]);
  // breadcrumbs-container only exists once decorated, so that anchor falls back to the end here
  assert.deepEqual(order(main), ['[site-search-1]', 'notice', 'breadcrumbs', 'body', '[article-list-1]', 'related', '[tail-1]', '[news-filter-1,missing-1]']);
});

test('anchors also resolve against decorated sections (classes), never against wiring sections', () => {
  const { doc, main, authored } = page(['a', 'b']);
  authored[1].classList.add('section', 'pale-blue', 'cards-container');
  authored[0].classList.add('section', 'breadcrumbs-container');
  const rows = [
    {
      page: '/p', blockId: 'x-1', placement: 'after:breadcrumbs-container', section: 'pale-blue',
    },
    { page: '/p', blockId: 'y-1', placement: 'before:pale-blue' },
  ];
  instantiateWiringBlocks(main, wiringOf(rows), {
    document: doc, location: { pathname: '/p' }, authored,
  });
  // y-1 lands before the authored pale-blue section, not before the wiring section styled pale-blue
  assert.deepEqual(order(main), ['a', '[x-1]', '[y-1]', 'b']);
});

test('insertAfter pointing at a section that left <main> (site notice) → start', () => {
  const { doc, main, authored } = page(['notice', 'body']);
  const header = doc.createElement('header');
  doc.body.append(header);
  header.append(authored[0]); // extractSiteNotice moved it above the header
  instantiateWiringBlocks(main, wiringOf([{ page: '/p', blockId: 'z-1', insertAfter: 0 }]), {
    document: doc, location: { pathname: '/p' }, authored,
  });
  assert.deepEqual(order(main), ['[z-1]', 'body']);
});

test('placementOf: placement wins over insertAfter', () => {
  assert.equal(placementOf({ placement: 'start', insertAfter: 2 }), 'start');
  assert.equal(placementOf({ placement: '', insertAfter: 2 }), '2');
  assert.equal(placementOf({}), '');
  assert.equal(resolvePlacement({ children: [], firstElementChild: null }, 'start').side, 'end');
});

test('block markup: class = name + classes, data-wiring-block-id, key/value config rows', () => {
  const doc = fakeDocument();
  const block = buildWiringBlock(doc, {
    page: '/p',
    template: 't',
    blockId: 'event-list-2',
    placement: 'end',
    section: 'light-gray',
    classes: 'compact, two-up',
    pageSize: 6,
    'Results Page': 'https://search.beaconhealthsystem.org/',
    filters: { venue: 'x' },
    empty: '',
  });
  assert.equal(block.className, 'event-list compact two-up');
  assert.equal(block.getAttribute('data-wiring-block-id'), 'event-list-2');
  const rows = block.children.map((r) => [r.children[0].textContent, r.children[1].textContent]);
  assert.deepEqual(rows, [['page-size', '6'], ['Results Page', 'https://search.beaconhealthsystem.org/'], ['filters', '{"venue":"x"}']]);
});

test('{meta:} values and template rows are resolved before the block is built', () => {
  const { main } = run(['body'], [
    {
      page: '/venue/*', template: 'venue-detail', blockId: 'event-list-1', venue: '{meta:venue}',
    },
    { page: '/news/*', blockId: 'article-list-1' },
  ], { path: '/venue/century-center', meta: { template: 'venue-detail', venue: 'Century Center' } });
  const block = main.querySelector('[data-wiring-block-id="event-list-1"]');
  assert.ok(block);
  assert.equal(block.children[0].children[1].textContent, 'Century Center');
  assert.equal(main.querySelector('[data-wiring-block-id="article-list-1"]'), null);
});

test('localhost: /content prefix is dropped before matching', () => {
  const { main } = run(['body'], [{ page: '/neurological-care', blockId: 'x-1' }], {
    path: '/content/neurological-care', hostname: 'localhost',
  });
  assert.deepEqual(order(main), ['body', '[x-1]']);
});

test('no wiring / no matching rows / no main: nothing inserted, no throw', () => {
  const { main } = run(['body'], [{ page: '/other', blockId: 'x-1' }]);
  assert.deepEqual(order(main), ['body']);
  assert.deepEqual(instantiateWiringBlocks(main, null, {}), { sections: [], blocks: [] });
  assert.deepEqual(instantiateWiringBlocks(null, wiringOf([{ blockId: 'x-1' }]), {}), { sections: [], blocks: [] });
});

test('new sections are decorated through the injected aem.js functions, in place', () => {
  const calls = [];
  const { main } = run(['intro', 'body'], [{
    page: '/p', blockId: 'x-1', insertAfter: 0, section: 'blue',
  }], {
    deps: {
      decorateSections: (holder) => {
        calls.push(['sections', holder.children.length]);
        holder.children.forEach((s) => s.classList.add('section'));
      },
      decorateBlocks: (s) => {
        calls.push(['blocks', s.querySelectorAll('.section-metadata').length]);
        s.querySelectorAll('[data-wiring-block-id]').forEach((b) => b.classList.add('block'));
      },
    },
  });
  assert.deepEqual(calls, [['sections', 1], ['blocks', 1]]);
  assert.deepEqual(order(main), ['intro', '[x-1]', 'body']);
  assert.ok(main.children[1].classList.contains('section'));
  assert.ok(main.querySelector('[data-wiring-block-id="x-1"]').classList.contains('block'));
  // the section-metadata block keeps its style for the section-metadata block / layout
  assert.deepEqual(sectionStyleList(main.children[1]), ['section', 'blue']);
});

test('one failing section decoration does not stop the others', () => {
  let n = 0;
  const { main, result } = run(['a'], [
    { page: '/p', blockId: 'x-1', placement: 'start' },
    { page: '/p', blockId: 'y-1' },
  ], { deps: { decorateBlocks: () => { n += 1; if (n === 1) throw new Error('boom'); } } });
  assert.equal(result.sections.length, 2);
  assert.deepEqual(order(main), ['[x-1]', 'a', '[y-1]']);
  assert.deepEqual(result.blocks.map((b) => b.getAttribute('data-wiring-block-id')), ['y-1']);
});

/* ------------------------- ids, registration, toggle ------------------------- */

function decoratedPage() {
  const doc = fakeDocument();
  const mk = (name, parent, attrs = {}) => {
    const b = doc.createElement('div');
    b.className = `${name} block`;
    b.setAttribute('data-block-name', name);
    Object.entries(attrs).forEach(([k, v]) => b.setAttribute(k, v));
    parent.append(b);
    return b;
  };
  const header = doc.createElement('header');
  const main = doc.createElement('main');
  const footer = doc.createElement('footer');
  doc.body.append(header, main, footer);
  return {
    doc,
    header: mk('header', header),
    cards1: mk('location-cards', main),
    wired: mk('location-cards', main, { 'data-wiring-block-id': 'location-cards-1' }),
    cards2: mk('location-cards', main),
    meta: mk('section-metadata', main),
    hero: mk('hero', main),
    footer: mk('footer', footer),
  };
}

test('authored ids: <name>-<n> in document order, skipping wiring-owned ids, stable once set', () => {
  const p = decoratedPage();
  assignWiringIds(p.doc);
  assert.equal(p.header.dataset.wiringId, 'header-1');
  assert.equal(p.cards1.dataset.wiringId, 'location-cards-2');
  assert.equal(p.cards2.dataset.wiringId, 'location-cards-3');
  assert.equal(p.hero.dataset.wiringId, 'hero-1');
  assert.equal(p.meta.dataset.wiringId, undefined, 'metadata blocks are never wired');
  assert.equal(wiringIdOf(p.wired), 'location-cards-1');
  assignWiringIds(p.doc);
  assert.equal(p.cards1.dataset.wiringId, 'location-cards-2');
});

test('registerWiringBlock stamps data-wiring-block-id and registers ports on the bus', () => {
  const p = decoratedPage();
  const bus = createBlockBus({ location: { pathname: '/' }, history: { replaceState() {} } });
  const id = registerWiringBlock(p.header, 'header', { outputs: ['location', 'searchQuery'] }, bus);
  assert.equal(id, 'header-1');
  assert.equal(p.header.getAttribute('data-wiring-block-id'), 'header-1');
  assert.deepEqual(bus.blocks['header-1'].ports, { inputs: [], outputs: ['location', 'searchQuery'] });
});

test('registration sweep: only blocks whose module exports wiringPorts, one import per name', async () => {
  const p = decoratedPage();
  const bus = createBlockBus({ location: { pathname: '/' }, history: { replaceState() {} } });
  const imported = [];
  const ports = { header: { outputs: ['location'] }, 'location-cards': { inputs: ['location'] } };
  const ids = await registerAuthoredBlocks(p.doc, {
    bus,
    loadModule: async (name) => {
      imported.push(name);
      if (name === 'hero') throw new Error('404');
      return ports[name] ? { wiringPorts: ports[name] } : {};
    },
  });
  assert.deepEqual(ids.sort(), ['header-1', 'location-cards-1', 'location-cards-2', 'location-cards-3']);
  assert.deepEqual([...new Set(imported)].sort(), ['footer', 'header', 'hero', 'location-cards']);
  assert.equal(imported.filter((n) => n === 'location-cards').length, 1);
  assert.equal(p.hero.getAttribute('data-wiring-block-id'), null);
  assert.equal(p.cards2.getAttribute('data-wiring-block-id'), 'location-cards-3');
});

test('Wire Blocks toggle reaches the overlay on every click, with no aem-sidekick present yet', async () => {
  const registered = [];
  const doc = { addEventListener: (type, fn, capture) => registered.push({ type, fn, capture }) };
  let opened = 0;
  listenForWiringToggle(doc, async () => ({ init: async () => { opened += 1; return true; } }));
  assert.equal(registered.length, 1);
  assert.equal(registered[0].type, 'custom:wiring-toggle');
  assert.equal(registered[0].capture, true);
  registered[0].fn();
  registered[0].fn();
  await new Promise((resolve) => { setTimeout(resolve, 0); });
  assert.equal(opened, 2);
});

/* ------------------------- wiring handles (Phase B) ------------------------- */

test('wiringHandle: authored blocks queue on/emit until the sweep, then get ids that skip binding ids', async () => {
  resetWiringHandles();
  const p = decoratedPage();
  const bus = createBlockBus({ location: { pathname: '/' }, history: { replaceState() {} } });
  // decorated before the wiring is known: no id yet, nothing reaches the bus
  const header = wiringHandle(p.header, 'header', { outputs: ['location'] }, bus);
  const cards = wiringHandle(p.cards1, 'location-cards', { inputs: ['location'] }, bus);
  const got = [];
  cards.on('location', (v) => got.push(v.zip));
  header.emit('location', { zip: '11111' });
  header.emit('location', { zip: '46514' }); // latest value per port wins
  assert.equal(header.id, null);
  assert.equal(header.ready, false);
  assert.deepEqual(header.wiresFrom('location'), []);
  assert.equal(Object.keys(bus.blocks).length, 0);
  bus.setWiring({
    wires: {
      data: [{
        sourceBlock: 'header-1', sourcePort: 'location', targetBlock: 'location-cards-2', targetPort: 'location',
      }],
    },
    bindings: { data: [] },
  });
  await registerAuthoredBlocks(p.doc, { bus, loadModule: async () => ({}) });
  assert.equal(header.id, 'header-1');
  assert.equal(cards.id, 'location-cards-2', 'location-cards-1 belongs to the wiring block');
  assert.equal(p.cards1.getAttribute('data-wiring-block-id'), 'location-cards-2');
  assert.deepEqual(got, ['46514'], 'the queued value is flushed once, along the wire');
  assert.equal(header.wiresFrom('location').length, 1);
  // after the sweep, new handles register at once
  const late = wiringHandle(p.cards2, 'location-cards', { inputs: ['location'] }, bus);
  assert.equal(late.id, 'location-cards-3');
  resetWiringHandles();
});

test('wiringHandle: blocks created from a binding row register immediately; urlState is forwarded', () => {
  resetWiringHandles();
  const p = decoratedPage();
  const bus = createBlockBus({ location: { pathname: '/', search: '?q=x' }, history: { replaceState() {} } });
  const h = wiringHandle(p.wired, 'location-cards', { outputs: ['filterState'] }, bus);
  assert.equal(h.id, 'location-cards-1');
  assert.ok(bus.blocks['location-cards-1']);
  const seen = [];
  h.on('filterState', (v) => seen.push(v.q));
  h.urlState((params) => ({ q: params.get('q').toUpperCase(), facets: {} }));
  bus.start({ wiring: { wires: { data: [] }, bindings: { data: [] } } });
  assert.deepEqual(seen.slice(-1), ['X']);
  resetWiringHandles();
});

/* ------------------------- dedupe (until Phase C) -------------------------- */

const ids = (rows) => rows.map((r) => r.blockId);

test('dedupe: an authored block of the same name absorbs one row of that name, in sheet order', () => {
  const rows = [{ blockId: 'article-list-1' }, { blockId: 'article-list-2' }, { blockId: 'newsletter-signup-1' }];
  const { rows: kept, skipped } = dedupeBindingRows(rows, [{ name: 'article-list' }]);
  assert.deepEqual(ids(skipped.map((s) => s.row)), ['article-list-1']);
  assert.deepEqual(ids(kept), ['article-list-2', 'newsletter-signup-1']);
  assert.deepEqual(dedupeBindingRows(rows, []).rows, rows);
});

test('dedupe: legacy combined blocks cover their split filter + list rows', () => {
  const search = dedupeBindingRows(
    [{ blockId: 'search-box-1' }, { blockId: 'search-results-1' }],
    [{ name: 'site-search' }],
  );
  assert.deepEqual(search.rows, []);
  const events = dedupeBindingRows(
    [{ blockId: 'event-filter-1' }, { blockId: 'event-list-1' }],
    [{ name: 'event-list', shape: 'combined' }],
  );
  assert.deepEqual(events.rows, []);
  const news = dedupeBindingRows(
    [{ blockId: 'news-filter-1' }, { blockId: 'article-list-1' }],
    [{ name: 'article-list', classes: ['article-list', 'featured-sidebar'] }],
  );
  assert.deepEqual(news.rows, []);
  // one combined block covers one pair only
  const two = dedupeBindingRows(
    [{ blockId: 'search-box-1' }, { blockId: 'search-results-1' }, { blockId: 'search-box-2' }],
    [{ name: 'site-search' }],
  );
  assert.deepEqual(ids(two.rows), ['search-box-2']);
});

test('dedupe: event-list shapes — list-only covers the list, not the filter; related cards are their own role', () => {
  const pair = [{ blockId: 'event-filter-1' }, { blockId: 'event-list-1' }];
  assert.deepEqual(ids(dedupeBindingRows(pair, [{ name: 'event-list', shape: 'list' }]).rows), ['event-filter-1']);
  const cardsRow = { blockId: 'event-list-1', classes: 'related-cards' };
  const authoredCards = { name: 'event-list', classes: ['event-list', 'related-cards'] };
  assert.deepEqual(dedupeBindingRows([cardsRow], [authoredCards]).rows, []);
  assert.deepEqual(ids(dedupeBindingRows(pair, [authoredCards]).rows), ['event-filter-1', 'event-list-1']);
  assert.deepEqual(dedupeBindingRows([cardsRow], [{ name: 'event-list', shape: 'combined' }]).rows, [cardsRow]);
  assert.equal(bindingRole({ blockId: 'event-list-2', classes: 'compact, related-cards' }), 'event-list:cards');
  assert.deepEqual(authoredRoles({ name: 'fragment' }), []);
});

test('dedupe: news strips (pagination off / tabs) are their own role and never cover the news filter', () => {
  const strip = { name: 'article-list', shape: 'strip' };
  const paged = { name: 'article-list', classes: ['article-list', 'featured-sidebar'] };
  const rows = [
    { blockId: 'news-filter-1' },
    { blockId: 'article-list-1', classes: 'featured-sidebar' },
    { blockId: 'article-list-2', pagination: 'off' },
  ];
  // /news before re-import: featured list + strip authored → everything covered
  assert.deepEqual(dedupeBindingRows(rows, [paged, strip]).rows, []);
  // only the strip authored → filter + paged list are created, the strip row is skipped
  assert.deepEqual(ids(dedupeBindingRows(rows, [strip]).rows), ['news-filter-1', 'article-list-1']);
  // news post: the authored "Recent news" strip covers the template strip row
  assert.deepEqual(dedupeBindingRows([{ blockId: 'article-list-1', pagination: 'Off' }], [strip]).rows, []);
  assert.equal(bindingRole({ blockId: 'article-list-1', classes: 'tabs' }), 'article-list:strip');
  assert.deepEqual(authoredRoles({ name: 'article-list', classes: 'article-list tabs' }), ['article-list:strip']);
});

test('describeAuthoredBlock: decorated name/shape, or undecorated class + Toolbar row', () => {
  const doc = fakeDocument();
  const decorated = doc.createElement('div');
  decorated.className = 'event-list block';
  decorated.dataset.blockName = 'event-list';
  decorated.dataset.shape = 'list';
  assert.equal(describeAuthoredBlock(decorated).shape, 'list');
  const raw = doc.createElement('div');
  raw.className = 'event-list';
  const row = doc.createElement('div');
  const k = doc.createElement('div'); k.textContent = 'Toolbar';
  const v = doc.createElement('div'); v.textContent = 'Off';
  row.append(k, v);
  raw.append(row);
  assert.deepEqual([describeAuthoredBlock(raw).name, describeAuthoredBlock(raw).shape], ['event-list', 'list']);
  const plain = doc.createElement('div');
  plain.className = 'event-list';
  assert.equal(describeAuthoredBlock(plain).shape, 'combined');
  const news = doc.createElement('div');
  news.className = 'article-list';
  const prow = doc.createElement('div');
  const pk = doc.createElement('div'); pk.textContent = 'Pagination';
  const pv = doc.createElement('div'); pv.textContent = 'off';
  prow.append(pk, pv);
  news.append(prow);
  assert.equal(describeAuthoredBlock(news).shape, 'strip');
});

test('instantiation skips rows covered by authored blocks, stamps data-wiring-covers, keeps the rest', () => {
  const rows = [
    { blockId: 'event-filter-1', placement: 'end', section: 'calendar' },
    { blockId: 'event-list-1', placement: 'end', section: 'calendar' },
    { blockId: 'newsletter-signup-1' },
  ];
  const { main, result } = run([{ label: 'a', blocks: ['event-list'] }, 'b'], rows);
  assert.deepEqual(ids(result.skipped.map((s) => s.row)), ['event-filter-1', 'event-list-1']);
  assert.deepEqual(order(main), ['a', 'b', '[newsletter-signup-1]']);
  const legacy = main.children[0].children[0];
  assert.equal(legacy.getAttribute('data-wiring-covers'), 'event-filter-1,event-list-1');
  // the legacy block's id is not taken by the skipped rows: it becomes event-list-1
  legacy.dataset.blockName = 'event-list';
  legacy.classList.add('block');
  assert.equal(wiringIdOf(legacy, legacy.ownerDocument), 'event-list-1');
});

test('instantiation: every row skipped → nothing inserted; dedupe off (deps or ?wiring-dedupe=off) keeps all', () => {
  const rows = [{ blockId: 'search-box-1' }, { blockId: 'search-results-1' }];
  const covered = run([{ label: 'a', blocks: ['site-search'] }], rows);
  assert.deepEqual(order(covered.main), ['a']);
  assert.equal(covered.result.sections.length, 0);
  const off = run([{ label: 'a', blocks: ['site-search'] }], rows, { deps: { dedupe: false } });
  assert.deepEqual(order(off.main), ['a', '[search-box-1,search-results-1]']);
  const p = page([{ label: 'a', blocks: ['site-search'] }]);
  instantiateWiringBlocks(p.main, wiringOf(rows), {
    document: p.doc,
    location: { pathname: '/p', hostname: 'localhost', search: '?wiring-dedupe=off' },
    authored: p.authored,
  });
  assert.deepEqual(order(p.main), ['a', '[search-box-1,search-results-1]']);
  assert.equal(dedupeDisabled({ search: '?wiring-dedupe=on' }), false);
});

test('authoredBlocksIn: decorated sections use data-block-name (fragments included), wiring sections ignored', () => {
  const doc = fakeDocument();
  const main = doc.createElement('main');
  const s1 = doc.createElement('div');
  s1.className = 'section';
  const wrapper = doc.createElement('div');
  wrapper.className = 'default-content-wrapper';
  const frag = doc.createElement('div');
  frag.className = 'fragment block';
  frag.dataset.blockName = 'fragment';
  const inner = doc.createElement('div');
  inner.className = 'newsletter-signup block';
  inner.dataset.blockName = 'newsletter-signup';
  frag.append(inner);
  s1.append(wrapper, frag);
  const wired = doc.createElement('div');
  wired.setAttribute('data-wiring-section', '');
  const wb = doc.createElement('div');
  wb.className = 'article-list block';
  wb.dataset.blockName = 'article-list';
  wired.append(wb);
  main.append(s1, wired);
  assert.deepEqual(authoredBlocksIn(main).map((d) => d.name), ['newsletter-signup']);
});

test('authoredBlocksIn / dedupe: a legacy newsletter link (default content) covers one newsletter-signup row', () => {
  const doc = fakeDocument();
  const main = doc.createElement('main');
  const s1 = doc.createElement('div');
  s1.className = 'section';
  const wrapper = doc.createElement('div');
  wrapper.className = 'default-content-wrapper';
  const p = doc.createElement('p');
  const a = doc.createElement('a');
  a.setAttribute('href', 'https://cloud.e.beaconhealthsystem.org/newsletter-signup');
  p.append(a);
  wrapper.append(p);
  // the same link inside a block (hero) is block content, not a stand-in
  const hero = doc.createElement('div');
  hero.className = 'hero-banner block';
  hero.dataset.blockName = 'hero-banner';
  const a2 = doc.createElement('a');
  a2.setAttribute('href', 'https://cloud.e.beaconhealthsystem.org/newsletter-signup');
  hero.append(a2);
  s1.append(wrapper, hero);
  main.append(s1);
  const found = authoredBlocksIn(main);
  assert.deepEqual(found.map((d) => [d.name, d.shape || '']), [['hero-banner', ''], ['newsletter-signup', 'link']]);
  const { rows, skipped } = dedupeBindingRows([{ blockId: 'newsletter-signup-1' }, { blockId: 'newsletter-signup-2' }], found);
  assert.deepEqual(skipped.map((x) => x.row.blockId), ['newsletter-signup-1']);
  assert.deepEqual(rows.map((r) => r.blockId), ['newsletter-signup-2']);
  // undecorated section: same rule
  const main2 = doc.createElement('main');
  const s2 = doc.createElement('div');
  const p2 = doc.createElement('p');
  const a3 = doc.createElement('a');
  a3.setAttribute('href', 'https://cloud.e.beaconhealthsystem.org/newsletter-signup');
  p2.append(a3);
  s2.append(p2);
  main2.append(s2);
  assert.deepEqual(authoredBlocksIn(main2).map((d) => d.name), ['newsletter-signup']);
});
