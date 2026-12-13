/**
 * wiring.js — Beacon page glue for the block bus.
 * Adapted from badvision/smb-eds-template (scripts/scripts.js
 * `instantiateFromWiring` / `listenForWiringToggle`).
 *
 * Unlike the template (which imports block modules itself), wiring blocks
 * here become REAL EDS blocks: each binding row yields a block div (class =
 * block name, content = key/value config rows) inside a new section placed
 * per the row's placement; aem.js `decorateSections`/`decorateBlock` and
 * `loadSection`/`loadBlock` then load the block's JS + CSS exactly like an
 * authored block. Authored blocks that export `wiringPorts` are registered
 * with `<name>-<n>` ids (document order) so they can be wired too.
 *
 * Everything is dependency-injected (document, decorate functions, module
 * loader) and side-effect free on import, so it runs in Node tests.
 */

import {
  pageBindings,
  pagePathFor,
  resolveMetaValues,
  blockNameOf,
  assignBlockIds,
  fetchWiring,
  RESERVED_BINDING_KEYS,
} from './block-bus.js';

/** Section-metadata style values of an authored (undecorated) or decorated section. */
function metadataStyles(section) {
  const meta = section.querySelector && section.querySelector('div.section-metadata');
  if (!meta) return [];
  const row = [...meta.children].find((r) => r.children[0]
    && r.children[0].textContent.trim().toLowerCase() === 'style');
  if (!row || !row.children[1]) return [];
  return row.children[1].textContent.split(',')
    .map((v) => v.trim().toLowerCase().replace(/[^0-9a-z]+/g, '-').replace(/^-+|-+$/g, ''))
    .filter(Boolean);
}

/**
 * Style names of a section in either shape: its class list (decorated, or
 * after section-metadata applied) plus its section-metadata `style` values
 * (authored / not yet loaded).
 * @param {Element} section
 * @returns {string[]}
 */
export function sectionStyleList(section) {
  if (!section) return [];
  const classes = section.classList ? [...section.classList] : [];
  return [...new Set([...classes, ...metadataStyles(section)])];
}

/** Placement value of a binding row (`placement` wins over the template's `insertAfter`). */
export function placementOf(row) {
  const raw = row && (row.placement != null && String(row.placement).trim() !== ''
    ? row.placement : row.insertAfter);
  return raw == null ? '' : String(raw).trim();
}

/**
 * Resolve a placement against `<main>`.
 *   - integer k (`insertAfter`): after authored child k (authored = main's
 *     children captured before anything was moved/inserted); a child no
 *     longer in main (e.g. the site notice moved above the header) → start
 *   - `start`: before the first child of main
 *   - `before:<style>` / `after:<style>`: before/after the first section of
 *     main whose classes or section-metadata style include `<style>`
 *   - `end`, empty, unknown, out of range, or an anchor that is not found → end
 * @returns {{ref: ?Element, side: 'before'|'after'|'end', key: string}}
 */
export function resolvePlacement(main, placement, authored = []) {
  const s = String(placement == null ? '' : placement).trim();
  const lower = s.toLowerCase();
  const end = { ref: null, side: 'end', key: 'end' };
  const start = () => (main.firstElementChild
    ? { ref: main.firstElementChild, side: 'before', key: 'start' }
    : end);
  if (!s || lower === 'end') return end;
  if (lower === 'start') return start();
  const anchor = lower.match(/^(before|after):\s*(.+)$/);
  if (anchor) {
    const style = anchor[2].trim().replace(/[^0-9a-z]+/g, '-').replace(/^-+|-+$/g, '');
    // anchors resolve against authored sections, never against wiring-created ones
    const section = [...main.children].find((c) => !c.hasAttribute('data-wiring-section')
      && sectionStyleList(c).includes(style));
    if (!section) return end;
    return { ref: section, side: anchor[1], key: `${anchor[1]}:${style}` };
  }
  const k = Number(s);
  if (Number.isInteger(k) && k >= 0 && k < authored.length) {
    const el = authored[k];
    if (el.parentElement !== main) return start();
    return { ref: el, side: 'after', key: `after#${k}` };
  }
  return end;
}

/** Config row label for a binding column (`pageSize` → `page-size`, `Page Size` kept). */
function configLabel(key) {
  return /\s/.test(key) ? key : key.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

/**
 * Build the block element for a binding row: `<div class="<name> <classes>"
 * data-wiring-block-id>` with one `<div><div>key</div><div>value</div></div>`
 * row per non-reserved column, so blocks read it with `readBlockConfig`
 * exactly like an authored key/value block. Object values are JSON.
 */
export function buildWiringBlock(doc, row) {
  const name = blockNameOf(row.blockId);
  const block = doc.createElement('div');
  const classes = String(row.classes || '').split(/[\s,]+/).map((c) => c.trim()).filter(Boolean);
  block.className = [name, ...classes].join(' ');
  block.setAttribute('data-wiring-block-id', row.blockId);
  Object.keys(row).filter((k) => !RESERVED_BINDING_KEYS.includes(k)).forEach((k) => {
    const v = row[k];
    if (v == null || v === '') return;
    const r = doc.createElement('div');
    const label = doc.createElement('div');
    label.textContent = configLabel(k);
    const value = doc.createElement('div');
    value.textContent = typeof v === 'object' ? JSON.stringify(v) : String(v);
    r.append(label, value);
    block.append(r);
  });
  return block;
}

/** An authored-shape section (`<div>` + optional section-metadata block) for wiring blocks. */
function buildSection(doc, sectionStyle) {
  const section = doc.createElement('div');
  section.setAttribute('data-wiring-section', '');
  if (sectionStyle) {
    const meta = doc.createElement('div');
    meta.className = 'section-metadata';
    const r = doc.createElement('div');
    const k = doc.createElement('div');
    k.textContent = 'style';
    const v = doc.createElement('div');
    v.textContent = sectionStyle;
    r.append(k, v);
    meta.append(r);
    section.append(meta);
  }
  return section;
}

/**
 * The page's applicable binding rows with `{meta:}` values resolved.
 * @param {object} wiring wiring document
 * @param {{path:string, template?:string}} ctx page context
 * @param {(name:string)=>string} getMeta metadata reader
 */
export function planWiringBlocks(wiring, ctx, getMeta) {
  return pageBindings(wiring, ctx)
    .filter((row) => blockNameOf(row.blockId))
    .map((row) => resolveMetaValues(row, getMeta));
}

/* ------------------------------------------------------------------ *
 * Dedupe (Beacon, until Phase C re-imports content): a binding row is  *
 * skipped when an authored block on the page already fills its role   *
 * ------------------------------------------------------------------ */

/**
 * Roles a legacy combined block fills besides its own name. The combined event-list
 * (toolbar inside) is the events filter too, a paged article-list (URL-param filters) the
 * news filter; related-cards / `Toolbar: off` lists and news strips are not.
 */
export const LEGACY_COVERS = {
  'site-search': ['search-box', 'search-results'],
  'event-list': ['event-filter'],
  'article-list': ['news-filter'],
};

const NOT_BLOCKS = ['section-metadata', 'metadata', 'fragment'];
const OFF = /^(off|no|false)$/i;

const optionList = (classes) => (Array.isArray(classes) ? classes : String(classes || '').split(/[\s,]+/))
  .map((c) => `${c}`.trim().toLowerCase()).filter(Boolean);

/**
 * Role of a binding row: its block name, except two shapes that are roles of their own so
 * they never stand in for, or are covered by, a filterable listing:
 *   - `event-list:cards`: event-list with the `related-cards` option (related events);
 *   - `article-list:strip`: article-list with `pagination: off` or the `tabs` option
 *     (e.g. "Recent news and inspiring stories").
 */
export function bindingRole(row) {
  const name = blockNameOf(row && row.blockId);
  const options = optionList(row && row.classes);
  if (name === 'event-list' && options.includes('related-cards')) return 'event-list:cards';
  if (name === 'article-list' && (options.includes('tabs') || OFF.test(`${row.pagination || ''}`.trim()))) {
    return 'article-list:strip';
  }
  return name;
}

/**
 * Roles an authored block fills.
 * @param {{name: string, classes?: string[]|string, shape?: string}} desc
 *   `shape`: event-list `combined` (toolbar inside, the default for an authored table),
 *   `list` (`Toolbar: off`) or `cards` (related-cards option); article-list `list`
 *   (default, paged) or `strip` (`Pagination: off` / tabs)
 * @returns {string[]}
 */
export function authoredRoles(desc) {
  const name = desc && desc.name;
  if (!name || NOT_BLOCKS.includes(name)) return [];
  const options = optionList(desc.classes);
  if (name === 'event-list') {
    const shape = options.includes('related-cards') ? 'cards' : (desc.shape || 'combined');
    if (shape === 'cards') return ['event-list:cards'];
    return shape === 'list' ? ['event-list'] : ['event-list', ...LEGACY_COVERS['event-list']];
  }
  if (name === 'article-list') {
    const strip = desc.shape === 'strip' || options.includes('tabs');
    return strip ? ['article-list:strip'] : ['article-list', ...LEGACY_COVERS['article-list']];
  }
  return [name, ...(LEGACY_COVERS[name] || [])];
}

/**
 * The dedupe rule (pure). Each authored block offers one slot per role it fills
 * ({@link authoredRoles}); binding rows take slots in sheet order and a row whose role has
 * a free slot is skipped. So an authored `site-search` absorbs one `search-box` and one
 * `search-results` row, a combined `event-list` one `event-filter` and one `event-list`
 * row, an `article-list` one `news-filter` and one `article-list` row, and any other
 * authored block one row of its own name (shapes as in {@link bindingRole}). Rows beyond
 * the authored count are kept. Positions are not compared: until Phase C a page either
 * still has its legacy blocks (all covered) or was re-imported without them (none).
 * @param {object[]} rows the page's binding rows (sheet order)
 * @param {object[]} authored descriptors `{ name, classes, shape, el? }` in document order
 * @returns {{rows: object[], skipped: {row: object, by: object}[]}}
 */
export function dedupeBindingRows(rows, authored = []) {
  const slots = new Map(); // role -> authored descriptors still free for it
  authored.forEach((desc) => authoredRoles(desc).forEach((role) => {
    if (!slots.has(role)) slots.set(role, []);
    slots.get(role).push(desc);
  }));
  const kept = [];
  const skipped = [];
  rows.forEach((row) => {
    const free = slots.get(bindingRole(row));
    if (free && free.length) skipped.push({ row, by: free.shift() });
    else kept.push(row);
  });
  return { rows: kept, skipped };
}

/** `?wiring-dedupe=off` shows every binding block even next to its legacy block (checks). */
export function dedupeDisabled(location) {
  const search = (location && location.search) || '';
  return /^(off|no|false|0)$/i.test(new URLSearchParams(search).get('wiring-dedupe') || '');
}

/** First-cell → second-cell text of an undecorated key/value row (lower-cased key). */
function rowValue(block, key) {
  const row = [...block.children].find((r) => r.children && r.children.length >= 2
    && r.children[0].textContent.trim().toLowerCase() === key);
  return row ? row.children[1].textContent.trim() : '';
}

/**
 * Descriptor of an authored block for {@link dedupeBindingRows}. Decorated blocks expose
 * `data-block-name` (event-list and article-list also stamp `data-shape` before they
 * render); undecorated ones are read from their class and the `Toolbar` / `Pagination` row.
 */
export function describeAuthoredBlock(el) {
  const name = (el.dataset && el.dataset.blockName) || (el.classList && [...el.classList][0]) || '';
  const classes = el.classList ? [...el.classList] : [];
  let shape = el.dataset && el.dataset.shape;
  if (name === 'event-list' && !shape) {
    shape = OFF.test(rowValue(el, 'toolbar')) ? 'list' : 'combined';
  }
  if (name === 'article-list' && !shape) {
    shape = OFF.test(rowValue(el, 'pagination')) ? 'strip' : 'list';
  }
  return {
    name, classes, shape, el,
  };
}

/**
 * Legacy call-to-action links (default content, not in a block) that stand in for a binding
 * row's block on pages not re-imported since Phase C: the newsletter signup link of the old
 * DA pages covers one `newsletter-signup` row, so those pages do not show it twice.
 */
export const LEGACY_LINKS = [
  { role: 'newsletter-signup', href: /cloud\.e\.beaconhealthsystem\.org\/newsletter-signup/i },
];

/** Is a node inside a block of its section (decorated or authored shape)? */
function inBlock(node, section) {
  for (let n = node.parentElement; n && n !== section; n = n.parentElement) {
    if (n.dataset && n.dataset.blockName) return true;
    if (n.parentElement === section && n.tagName === 'DIV' && n.className
      && !n.classList.contains('default-content-wrapper')) return true;
  }
  return false;
}

/**
 * Authored blocks of `<main>` (sections not created by wiring, blocks inside fragments
 * included) in document order, decorated or not, plus legacy call-to-action links
 * ({@link LEGACY_LINKS}, shape `link`).
 */
export function authoredBlocksIn(main) {
  const found = [];
  [...main.children].filter((s) => !s.hasAttribute('data-wiring-section')).forEach((section) => {
    const isDecorated = section.classList.contains('section') || section.hasAttribute('data-section-status');
    const blocks = isDecorated ? [...section.querySelectorAll('[data-block-name]')]
      : [...section.children].filter((c) => c.tagName === 'DIV' && c.className);
    blocks.filter((b) => !b.hasAttribute('data-wiring-block-id'))
      .forEach((b) => found.push(describeAuthoredBlock(b)));
    [...section.querySelectorAll('a')].forEach((a) => {
      const hit = LEGACY_LINKS.find((l) => l.href.test(a.getAttribute('href') || ''));
      if (hit && !inBlock(a, section)) {
        found.push({
          name: hit.role, classes: [], shape: 'link', el: a,
        });
      }
    });
  });
  return found.filter((d) => d.name && !NOT_BLOCKS.includes(d.name));
}

/**
 * Insert one section per (placement, section style) group of binding rows
 * into `<main>`, in sheet order, and return the new section elements.
 * Sections are authored-shape (undecorated); the caller decorates them.
 * One bad row never stops the others.
 */
export function placeWiringSections(main, rows, { document: doc, authored = [] } = {}) {
  const groups = new Map(); // placement key + style -> section
  const lastAt = new Map(); // anchor key -> last section placed there
  const created = [];
  rows.forEach((row) => {
    try {
      const where = resolvePlacement(main, placementOf(row), authored);
      const style = String(row.section || '').trim();
      const groupKey = `${where.key}|${style}`;
      let section = groups.get(groupKey);
      if (!section) {
        section = buildSection(doc, style);
        const prev = lastAt.get(where.key);
        if (prev) prev.after(section);
        else if (where.side === 'before') where.ref.before(section);
        else if (where.side === 'after') where.ref.after(section);
        else main.append(section);
        lastAt.set(where.key, section);
        groups.set(groupKey, section);
        created.push(section);
      }
      const meta = section.querySelector(':scope > div.section-metadata');
      const block = buildWiringBlock(doc, row);
      if (meta) meta.before(block);
      else section.append(block);
    } catch (e) {
      // a malformed row must not halt boot
    }
  });
  return created;
}

/**
 * Instantiate the page's wiring blocks as real EDS blocks.
 * @param {Element} main the page's <main>
 * @param {object|null} wiring wiring document
 * @param {object} deps `document`, `location`, `getMetadata`, `authored`
 *   (main's children captured before decoration), `decorateSections(el)`,
 *   `decorateBlocks(section)` (aem.js; decorates the wiring blocks and the
 *   section-metadata block of the new section)
 * @returns {{sections: Element[], blocks: Element[]}}
 */
export function instantiateWiringBlocks(main, wiring, deps = {}) {
  const none = { sections: [], blocks: [] };
  if (!main || !wiring) return none;
  const doc = deps.document || main.ownerDocument;
  const location = deps.location || (typeof window !== 'undefined' ? window.location : { pathname: '/' });
  const getMeta = deps.getMetadata || (() => '');
  const ctx = { path: pagePathFor(location.pathname, location.hostname), template: getMeta('template') };
  let rows = planWiringBlocks(wiring, ctx, getMeta);
  let skipped = [];
  if (rows.length && deps.dedupe !== false && !dedupeDisabled(location)) {
    ({ rows, skipped } = dedupeBindingRows(rows, authoredBlocksIn(main)));
    skipped.forEach(({ row, by }) => {
      if (!by.el || !by.el.setAttribute) return;
      const ids = (by.el.getAttribute('data-wiring-covers') || '').split(',').filter(Boolean);
      by.el.setAttribute('data-wiring-covers', [...ids, row.blockId].join(','));
    });
  }
  if (!rows.length) return { ...none, skipped };
  const authored = deps.authored || [];
  const sections = placeWiringSections(main, rows, { document: doc, authored });
  const blocks = [];
  sections.forEach((section) => {
    try {
      if (deps.decorateSections) {
        // decorateSections works on `:scope > div`: decorate the new section alone
        const holder = doc.createElement('div');
        const marker = doc.createElement('div');
        section.before(marker);
        holder.append(section);
        deps.decorateSections(holder);
        marker.replaceWith(section);
      }
      if (deps.decorateBlocks) deps.decorateBlocks(section);
      blocks.push(...section.querySelectorAll('[data-wiring-block-id]'));
    } catch (e) {
      // one failing section never halts boot
    }
  });
  return { sections, blocks, skipped };
}

/* ------------------------------------------------------------------ *
 * Block ids for authored blocks                                       *
 * ------------------------------------------------------------------ */

/** Every EDS block on the page (header, main, footer, fragments) in document order. */
function pageBlocks(doc) {
  return [...doc.querySelectorAll('.block[data-block-name]')]
    .filter((b) => !['section-metadata', 'metadata', 'fragment'].includes(b.dataset.blockName));
}

/**
 * Give every authored block without an id a stable candidate id
 * (`data-wiring-id`, `<name>-<n>` in document order, skipping ids that
 * wiring blocks own). Ids, once assigned, never change.
 * @returns {Element[]} the blocks considered
 */
export function assignWiringIds(doc) {
  const all = pageBlocks(doc);
  const taken = all.map((b) => b.dataset.wiringBlockId || b.dataset.wiringId).filter(Boolean);
  const pending = all.filter((b) => !b.dataset.wiringBlockId && !b.dataset.wiringId);
  const ids = assignBlockIds(pending.map((b) => b.dataset.blockName), taken);
  pending.forEach((b, i) => { b.dataset.wiringId = ids[i]; });
  return all;
}

/** The wiring id of a block (binding id, or the authored `<name>-<n>` id). */
export function wiringIdOf(block, doc = block.ownerDocument) {
  if (block.dataset.wiringBlockId) return block.dataset.wiringBlockId;
  if (!block.dataset.wiringId) assignWiringIds(doc);
  return block.dataset.wiringId || null;
}

/**
 * Register a block with the bus: stamps `data-wiring-block-id` (shown in
 * the overlay) and calls `bus.register`. Blocks call this from `decorate`.
 * @returns {string} the block id
 */
export function registerWiringBlock(
  block,
  name,
  ports,
  bus = globalThis.window?.hlx?.blockBus,
) {
  const id = wiringIdOf(block);
  block.setAttribute('data-wiring-block-id', id);
  if (bus) bus.register(id, name || block.dataset.blockName, ports || {});
  return id;
}

/* ------------------------------------------------------------------ *
 * Wiring handles (Beacon): bus access for blocks that decorate before  *
 * the wiring sheet is known                                           *
 * ------------------------------------------------------------------ */

/** Authored blocks waiting for their final id: block -> finish(). */
const pendingHandles = new Map();
let authoredSwept = false;

/**
 * A block's bus handle. Authored blocks decorate before the wiring sheet is fetched, so
 * their `<name>-<n>` id is only final once the wiring blocks exist (ids taken by binding
 * rows are skipped). The handle queues subscriptions and emits until then:
 * `registerAuthoredBlocks` (before `bus.start`) assigns the id, registers the block,
 * attaches the handlers and flushes the latest queued value per port (the bus replays
 * them along the wires on start). Blocks created from a binding row, or decorated after
 * that sweep, register at once.
 *
 *   const wire = wiringHandle(block, 'event-filter', wiringPorts);
 *   wire.on('pageChange', (v) => ...);
 *   wire.emit('filterState', state);
 *
 * @returns {{id: ?string, bus: ?object, ready: boolean, on: Function, emit: Function,
 *   urlState: Function, wiresFrom: Function, binding: Function}}
 */
export function wiringHandle(block, name, ports, bus = globalThis.window?.hlx?.blockBus) {
  let id = null;
  const subs = [];
  const emits = new Map();
  let reader = null;
  const handle = {
    get id() { return id; },
    get bus() { return bus; },
    get ready() { return id !== null; },
    on(port, fn) {
      if (id && bus) bus.on(id, port, fn);
      else subs.push([port, fn]);
    },
    emit(port, value) {
      if (id && bus) bus.emit(id, port, value);
      else {
        emits.delete(port);
        emits.set(port, value);
      }
    },
    urlState(fn) {
      if (id && bus) bus.urlState(id, fn);
      else reader = fn;
    },
    wiresFrom(port) {
      return id && bus && bus.wiresFrom ? bus.wiresFrom(id, port) : [];
    },
    binding() {
      return id && bus ? bus.binding(id) : null;
    },
  };
  const finish = () => {
    pendingHandles.delete(block);
    id = registerWiringBlock(block, name, ports, bus);
    if (!bus) return;
    if (reader) bus.urlState(id, reader);
    subs.forEach(([port, fn]) => bus.on(id, port, fn));
    emits.forEach((value, port) => bus.emit(id, port, value));
    subs.length = 0;
    emits.clear();
  };
  if (block.hasAttribute('data-wiring-block-id') || authoredSwept) finish();
  else pendingHandles.set(block, finish);
  return handle;
}

/** Test hook: forget pending handles and the sweep flag. */
export function resetWiringHandles() {
  pendingHandles.clear();
  authoredSwept = false;
}

/**
 * Register every block on the page whose module exports `wiringPorts`
 * (and that did not register itself). Modules are the ones aem.js already
 * imported, so this costs no extra request.
 * @param {Document} doc
 * @param {{bus?:object, loadModule?:(name:string)=>Promise<object>}} deps
 * @returns {Promise<string[]>} ids registered by this sweep
 */
export async function registerAuthoredBlocks(doc, deps = {}) {
  const bus = deps.bus || globalThis.window?.hlx?.blockBus;
  const base = globalThis.window?.hlx?.codeBasePath || '';
  const loadModule = deps.loadModule || ((name) => import(`${base}/blocks/${name}/${name}.js`));
  const blocks = assignWiringIds(doc);
  const registered = [];
  // blocks holding a wiring handle get their final id now (document order)
  blocks.filter((b) => pendingHandles.has(b)).forEach((b) => {
    pendingHandles.get(b)();
    registered.push(b.dataset.wiringBlockId);
  });
  // handles of blocks no longer in the document (or outside the sweep) still resolve
  [...pendingHandles.values()].forEach((finish) => finish());
  authoredSwept = true;
  const modules = new Map();
  await Promise.all(blocks.map(async (block) => {
    const name = block.dataset.blockName;
    if (bus && bus.blocks && bus.blocks[wiringIdOf(block, doc)]) return;
    try {
      if (!modules.has(name)) modules.set(name, loadModule(name));
      const mod = await modules.get(name);
      if (mod && mod.wiringPorts) {
        registered.push(registerWiringBlock(block, name, mod.wiringPorts, bus));
      }
    } catch (e) {
      // a block whose module failed to load is simply not wired
    }
  }));
  return registered;
}

/* ------------------------------------------------------------------ *
 * Wiring fetch (once per page) + Sidekick toggle                      *
 * ------------------------------------------------------------------ */

let wiringPromise = null;

/**
 * Fetch the wiring document once per page (repo copy first on localhost)
 * and reuse the same promise for instantiation and bus start.
 */
export function loadWiring(deps = {}) {
  if (!wiringPromise || deps.fresh) wiringPromise = fetchWiring(deps);
  return wiringPromise;
}

/**
 * Sidekick "Wire Blocks" button → lazy-load and toggle the wiring overlay.
 * Sidekick dispatches `custom:<event>` on its own `<aem-sidekick>` element as
 * a non-bubbling event, after this module ran: a capture listener on the
 * document receives every toggle regardless of when the element appears.
 */
export function listenForWiringToggle(
  doc = document,
  loadOverlay = () => import('../tools/sidekick/wiring/wiring-overlay.js'),
) {
  doc.addEventListener('custom:wiring-toggle', () => {
    loadOverlay()
      .then((overlay) => overlay.init())
      // eslint-disable-next-line no-console
      .catch((err) => console.error('Wire Blocks overlay failed to load', err));
  }, true);
}
