/**
 * block-bus.js — EDS reactive block-wiring runtime.
 * Adapted from badvision/smb-eds-template (scripts/block-bus.js).
 *
 * Typed pub/sub between page blocks driven by the DA-authored multi-sheet
 * `/config/wiring.json` (DA sheet `config/wiring`, sheets `wires` + `bindings`):
 *   wires row:    page, template, sourceBlock, sourcePort, targetBlock,
 *                 targetPort, transform ("passthrough" | "map:a->b,c->d"), urlSync
 *   bindings row: page, template, blockId, placement | insertAfter, section,
 *                 classes + per-block config (passed through to the block)
 *
 * Row matching (Beacon extension): `page` is an exact path, `*`/empty (all
 * pages) or a glob (`/news/*`, `*` = any run of characters); the optional
 * `template` column (comma-separated) is matched against the page's
 * `template` metadata. When both are set, both must match. When several
 * binding rows match the same blockId, the most specific one wins.
 *
 * Binding values may contain `{meta:<name>}`, replaced with the page's
 * metadata value (empty string when absent): one template row can serve all
 * venue pages with `venue: {meta:venue}`.
 *
 * Block instance ids are `<block-name>-<n>` (1-based). Every wired block
 * module exports `wiringPorts = { inputs, outputs }` and registers with
 * `window.hlx.blockBus.register(id, name, wiringPorts)`.
 *
 * Zero dependencies, no DOM requirement, ZERO side effects beyond publishing
 * the inert `window.hlx.blockBus` singleton: `createBlockBus()` accepts
 * injectable `fetch` / `location` / `history` / `hasDynamicBlocks` /
 * `getMetadata` for Node unit tests.
 */

/** Columns that drive matching/placement and are never passed to a block as config. */
export const RESERVED_BINDING_KEYS = [
  'page', 'template', 'blockId', 'placement', 'insertAfter', 'section', 'classes',
];

/** Parse a wiring.json payload (Helix multi-sheet, with single-sheet fallback). */
export function parseWiring(json) {
  if (!json || typeof json !== 'object') return { wires: [], bindings: [] };
  const rows = (sheet) => (sheet && Array.isArray(sheet.data) ? sheet.data : []);
  if (json[':names'] || json.wires || json.bindings) {
    return { wires: rows(json.wires), bindings: rows(json.bindings) };
  }
  if (Array.isArray(json.data)) {
    // Single-sheet fallback: wires carry sourceBlock/sourcePort, bindings do not.
    return json.data[0] && json.data[0].sourcePort
      ? { wires: json.data, bindings: [] }
      : { wires: [], bindings: json.data };
  }
  return { wires: [], bindings: [] };
}

/**
 * Wire transform. `passthrough`/empty passes the value through.
 * `map:a->b,c->d` renames object fields (a key missing at the top level falls
 * back to `value.record`).
 */
export function applyTransform(value, transform) {
  const spec = String(transform || '').trim();
  if (!spec || spec === 'passthrough' || !value || typeof value !== 'object') return value;
  if (!spec.startsWith('map:')) return value;
  const pairs = spec.slice(4).split(',')
    .map((p) => p.split('->').map((s) => s.trim()))
    .filter((p) => p.length === 2 && p[0] && p[1]);
  if (!pairs.length) return value;
  const out = {};
  Object.keys(value).forEach((k) => { out[k] = value[k]; });
  pairs.forEach(([src, dst]) => {
    if (src in value) {
      delete out[src];
      out[dst] = value[src];
    } else if (value.record && typeof value.record === 'object' && src in value.record) {
      out[dst] = value.record[src];
    }
  });
  return out;
}

/**
 * Serialize a wire's urlSync keys for an emitted value into a query string.
 * Keys resolve on the value or under `value.facets` (arrays join with ",");
 * empty values delete their param, unmanaged params are preserved.
 */
export function syncUrlState(currentSearch, value, spec) {
  const params = new URLSearchParams(currentSearch || '');
  String(spec || '').split(',').map((s) => s.trim()).filter(Boolean)
    .forEach((name) => {
      let v = value && typeof value === 'object' ? value[name] : undefined;
      if (v === undefined && value && value.facets) v = value.facets[name];
      if (Array.isArray(v)) v = v.join(',');
      if (v !== null && v !== undefined && String(v).length) params.set(name, String(v));
      else params.delete(name);
    });
  return params.toString();
}

const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]', '::1'];

/** Is this the local `aem up` dev server? */
export function isLocalHost(hostname) {
  return LOCAL_HOSTS.includes(String(hostname || '').toLowerCase());
}

/**
 * Normalize a page path for row matching: drop query/hash, `.html`/`.plain.html`,
 * a trailing slash and a trailing `index` (`/index` → `/`, `/news/index` → `/news`).
 */
export function normalizePagePath(path) {
  let p = String(path || '/').split(/[?#]/)[0] || '/';
  if (!p.startsWith('/')) p = `/${p}`;
  p = p.replace(/\.plain\.html$|\.html$/, '');
  if (p === '/index') return '/';
  if (p.endsWith('/index')) p = p.slice(0, -'/index'.length) || '/';
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
  return p;
}

/**
 * The page path wiring rows are matched against. On the local dev server
 * pages are served from the repo's `content/` folder (`/content/<path>`), so
 * that prefix is dropped there: `/content/news/x` matches `page: /news/*`.
 */
export function pagePathFor(pathname, hostname) {
  let p = String(pathname || '/');
  if (isLocalHost(hostname) && (p === '/content' || p.startsWith('/content/'))) {
    p = p.slice('/content'.length) || '/';
  }
  return normalizePagePath(p);
}

/** Wiring document URLs to try, in order (repo copy first on localhost). */
export function wiringUrls(location) {
  const host = location && location.hostname;
  return isLocalHost(host)
    ? ['/content/config/wiring.json', '/config/wiring.json']
    : ['/config/wiring.json'];
}

/**
 * Fetch the wiring document: the first URL of {@link wiringUrls} that answers
 * 2xx with JSON wins; every failure resolves to null (never rejects).
 * @param {{fetch?:Function, location?:object, init?:object}} [deps]
 * @returns {Promise<object|null>}
 */
export async function fetchWiring(deps = {}) {
  const fetchImpl = deps.fetch || (typeof fetch === 'function' ? fetch : null);
  const location = deps.location || (typeof window !== 'undefined' ? window.location : {});
  if (!fetchImpl) return null;
  const urls = wiringUrls(location);
  for (let i = 0; i < urls.length; i += 1) {
    try {
      // eslint-disable-next-line no-await-in-loop
      const res = await fetchImpl(urls[i], deps.init);
      if (res && res.ok) {
        // eslint-disable-next-line no-await-in-loop
        const json = await res.json();
        if (json && typeof json === 'object') return json;
      }
    } catch {
      // try the next URL
    }
  }
  return null;
}

function escapeRegExp(s) {
  return s.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Does a row's `page` value apply to a (normalized) page path?
 * Empty / `*` → every page; a value containing `*` is a glob (`*` matches any
 * run of characters, so `/news/*` matches every page below /news but not
 * /news itself); anything else is an exact (normalized) path.
 */
export function pageMatches(pattern, path) {
  const p = String(pattern == null ? '' : pattern).trim();
  if (!p || p === '*') return true;
  const target = normalizePagePath(path);
  if (p.includes('*')) {
    const glob = p.split(/[?#]/)[0];
    const re = new RegExp(`^${glob.split('*').map(escapeRegExp).join('.*')}$`);
    return re.test(target);
  }
  return normalizePagePath(p) === target;
}

/** Comparable template name (`News Article` → `news-article`). */
function templateKey(value) {
  return String(value || '').trim().toLowerCase().replace(/[^0-9a-z]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Does a row's `template` value (comma-separated, empty = any) match the page template? */
export function templateMatches(rowTemplate, pageTemplate) {
  const wanted = String(rowTemplate == null ? '' : rowTemplate).split(',').map(templateKey).filter(Boolean);
  if (!wanted.length) return true;
  const actual = templateKey(pageTemplate);
  return !!actual && wanted.includes(actual);
}

/** Normalize the second argument of the matchers: a path string or `{ path, template }`. */
function pageContext(pageOrCtx) {
  if (pageOrCtx && typeof pageOrCtx === 'object') {
    return { path: pageOrCtx.path || '/', template: pageOrCtx.template || '' };
  }
  return { path: pageOrCtx || '/', template: '' };
}

/** Is a wires/bindings row applicable to the page (path + template)? */
export function rowMatches(row, pageOrCtx) {
  if (!row || typeof row !== 'object') return false;
  const { path, template } = pageContext(pageOrCtx);
  return pageMatches(row.page, path) && templateMatches(row.template, template);
}

/**
 * Specificity of a matching row: exact page (10) > glob (5, a longer literal
 * prefix wins) > all pages (0); a template restriction adds 1 (so it breaks
 * ties without ever beating a more specific page).
 */
export function rowSpecificity(row) {
  const p = String((row && row.page) || '').trim();
  let score = 0;
  if (p && p !== '*') score = p.includes('*') ? 5 + Math.min(p.indexOf('*'), 999) / 1000 : 10;
  if (String((row && row.template) || '').trim()) score += 1;
  return score;
}

/**
 * Beacon: a binding row whose placement (or `insertAfter`) is `off` (also `none`, `skip`)
 * cancels its blockId on the pages it matches. With "most specific row wins" a page row
 * `page: /library, blockId: article-list-1, placement: off` removes the block a template or
 * glob row would otherwise create there.
 */
export function isCancelRow(row) {
  if (!row || typeof row !== 'object') return false;
  const raw = row.placement != null && String(row.placement).trim() !== ''
    ? row.placement : row.insertAfter;
  return /^(off|none|skip)$/i.test(String(raw == null ? '' : raw).trim());
}

/**
 * Binding rows that apply to a page, in sheet order (= layout order). When
 * several rows share a blockId, the most specific one wins (ties: first row)
 * and keeps its own sheet position. A winning cancel row ({@link isCancelRow})
 * removes the blockId from the page.
 * @param {object} json wiring document
 * @param {string|{path:string,template?:string}} pageOrCtx page path or context
 */
export function pageBindings(json, pageOrCtx) {
  const ctx = pageContext(pageOrCtx);
  const matching = parseWiring(json).bindings.filter((b) => rowMatches(b, ctx));
  const best = new Map();
  matching.forEach((row, i) => {
    const key = row.blockId || `#${i}`;
    const current = best.get(key);
    if (!current || rowSpecificity(row) > rowSpecificity(current)) best.set(key, row);
  });
  const winners = new Set([...best.values()].filter((row) => !isCancelRow(row)));
  return matching.filter((row) => winners.has(row));
}

/** Wire rows that apply to a page, in sheet order. */
export function pageWires(json, pageOrCtx) {
  const ctx = pageContext(pageOrCtx);
  return parseWiring(json).wires.filter((w) => rowMatches(w, ctx));
}

/**
 * Replace `{meta:<name>}` placeholders in a binding row's string values with
 * page metadata (empty string when absent). Matching/placement columns and
 * non-string values are left untouched. Returns a new row.
 * @param {object} row binding row
 * @param {(name:string)=>string} getMeta metadata reader
 */
export function resolveMetaValues(row, getMeta) {
  if (!row || typeof row !== 'object') return row;
  const read = typeof getMeta === 'function' ? getMeta : () => '';
  const out = {};
  Object.keys(row).forEach((k) => {
    const v = row[k];
    out[k] = (typeof v === 'string' && !['page', 'template', 'blockId'].includes(k))
      ? v.replace(/\{meta:([^}]+)\}/g, (_, name) => {
        const value = read(name.trim());
        return value == null ? '' : String(value);
      })
      : v;
  });
  return out;
}

/** Block name from a wiring blockId (`event-list-1` → `event-list`). */
export function blockNameOf(blockId) {
  return String(blockId || '').trim().replace(/-\d+$/, '');
}

/**
 * Assign `<name>-<n>` ids to blocks listed in document order: each name
 * counts from 1, skipping ids in `taken` (ids already owned by wiring
 * bindings on the page). Pure.
 * @param {string[]} names block names in document order
 * @param {Iterable<string>} [taken] ids that must not be reused
 * @returns {string[]} ids, aligned with `names`
 */
export function assignBlockIds(names, taken = []) {
  const used = new Set(taken);
  const next = Object.create(null);
  return names.map((name) => {
    let n = next[name] || 1;
    while (used.has(`${name}-${n}`)) n += 1;
    const id = `${name}-${n}`;
    used.add(id);
    next[name] = n + 1;
    return id;
  });
}

/** Default metadata reader (`<meta name>` / `<meta property>`), '' outside a page. */
function domMetadata(name) {
  if (typeof document === 'undefined' || !document.head) return '';
  const attr = name && name.includes(':') ? 'property' : 'name';
  const meta = [...document.head.querySelectorAll(`meta[${attr}="${name}"]`)]
    .map((m) => m.content).join(', ');
  return meta || '';
}

/**
 * Create a block bus.
 * @param {object} [opts] Injectable deps (fetch, location, history,
 *   hasDynamicBlocks, getMetadata) for DOM-free testing; all default to the page.
 */
export function createBlockBus(opts = {}) {
  const browser = typeof window !== 'undefined';
  const location = opts.location
    || (browser ? window.location : { pathname: '/', search: '', hash: '' });
  const history = opts.history || (browser ? window.history : { replaceState: () => {} });
  const hasDynamicBlocks = opts.hasDynamicBlocks
    || (() => (typeof document !== 'undefined' && !!document.querySelector('[data-wiring-block-id]')));
  const getMetadata = opts.getMetadata || domMetadata;

  /** Registered block instances: blockId -> { id, name, ports }. */
  const blocks = {};
  const handlers = Object.create(null); // blockId -> port -> fn(value)
  const bindingHandlers = Object.create(null); // blockId -> fn(bindingRow|null)
  const last = Object.create(null); // "blockId:port" -> last emitted/delivered value
  const urlReaders = Object.create(null); // blockId -> (URLSearchParams, bindingRow) => filterState
  let wires = [];
  let bindingRows = [];
  let applied = null; // the wiring payload currently applied (null = none yet)
  let started = false;
  let markStarted;
  const startedPromise = new Promise((resolve) => { markStarted = resolve; });

  /** The current page context used for row matching. */
  function context() {
    return {
      path: pagePathFor(location.pathname, location.hostname),
      template: getMetadata('template') || '',
    };
  }

  function deliver(blockId, port, value) {
    last[`${blockId}:${port}`] = value;
    const h = handlers[blockId] && handlers[blockId][port];
    if (h) h(value);
  }

  /** The binding row for a block with `{meta:}` values resolved, or null. */
  function binding(blockId) {
    const row = bindingRows.find((b) => b.blockId === blockId);
    return row ? resolveMetaValues(row, getMetadata) : null;
  }

  function lastValue(blockId, port) {
    return last[`${blockId}:${port}`];
  }

  /**
   * Rebuild filter state for a state-owner block (output `filterState`, no
   * `filterState` input) from the URL query string and route it down its
   * wires, so a shared `?q=...&facet=...` link restores the filtered view.
   */
  function hydrateBlock(b) {
    if (!b.ports.outputs.includes('filterState') || b.ports.inputs.includes('filterState')) return;
    const params = new URLSearchParams(location.search);
    const row = binding(b.id);
    if (typeof urlReaders[b.id] === 'function') {
      // Beacon: the block parses its own params (legacy aliases, paging, dates)
      const own = urlReaders[b.id](params, row);
      if (own && typeof own === 'object') {
        deliver(b.id, 'filterState', own);
        // eslint-disable-next-line no-use-before-define
        emit(b.id, 'filterState', own);
      }
      return;
    }
    const state = { q: params.get('q') || '', facets: {}, sort: '' };
    if (row && row.facetColumns) {
      String(row.facetColumns).split(',').map((s) => s.trim()).filter(Boolean)
        .forEach((col) => {
          const v = params.get(col);
          state.facets[col] = v ? v.split(',').filter(Boolean) : [];
        });
    }
    deliver(b.id, 'filterState', state);
    // eslint-disable-next-line no-use-before-define
    emit(b.id, 'filterState', state);
  }

  function hydrateFromUrl() {
    Object.values(blocks).forEach(hydrateBlock);
  }

  /** Register a block instance and its port manifest (called during decorate). */
  function register(id, name, ports = {}) {
    const entry = blocks[id] || { id, name, ports: { inputs: [], outputs: [] } };
    entry.name = name;
    entry.ports = {
      inputs: [...(ports.inputs || [])],
      outputs: [...(ports.outputs || [])],
    };
    blocks[id] = entry;
    if (started) hydrateBlock(entry);
    return entry;
  }

  /**
   * Beacon: register a block's URL reader, used by `hydrateFromUrl` instead of
   * the default `{ q, facets, sort }` rebuild. `reader(params, bindingRow)`
   * returns the block's full `filterState` (or null to skip). When the bus has
   * already started, the block is hydrated right away.
   */
  function urlState(blockId, reader) {
    urlReaders[blockId] = reader;
    if (started && blocks[blockId]) hydrateBlock(blocks[blockId]);
  }

  /** Beacon: the page's wires leaving a source port (e.g. to decide on a fallback). */
  function wiresFrom(blockId, port) {
    return wires.filter((w) => w.sourceBlock === blockId && (!port || w.sourcePort === port));
  }

  /** Beacon: the page's wires arriving at a target port. */
  function wiresTo(blockId, port) {
    return wires.filter((w) => w.targetBlock === blockId && (!port || w.targetPort === port));
  }

  /**
   * Register an input-port handler for a block. Ports are state-like: when a
   * value already reached this port (a source emitted before the target
   * loaded), the handler receives the latest value immediately.
   */
  function on(blockId, port, handler) {
    (handlers[blockId] || (handlers[blockId] = Object.create(null)))[port] = handler;
    const key = `${blockId}:${port}`;
    if (key in last && typeof handler === 'function') handler(last[key]);
  }

  /**
   * Register the callback invoked when this block's binding row (re)applies.
   * Called immediately when the wiring is already applied.
   */
  function onBinding(blockId, handler) {
    bindingHandlers[blockId] = handler;
    if (applied && typeof handler === 'function') handler(binding(blockId));
  }

  /**
   * Emit a port value from a source block: route it along every matching wire
   * (transform applied per wire), then replace the URL with the wire-managed
   * params so filtered views are shareable.
   */
  function emit(sourceId, port, value) {
    last[`${sourceId}:${port}`] = value;
    let synced = null;
    wires.forEach((w) => {
      if (w.sourceBlock !== sourceId || w.sourcePort !== port) return;
      deliver(w.targetBlock, w.targetPort, applyTransform(value, w.transform));
      if (w.urlSync && String(w.urlSync).trim()) {
        synced = syncUrlState(location.search, value, w.urlSync);
      }
    });
    if (synced !== null) {
      history.replaceState(null, '', `${location.pathname}${synced ? `?${synced}` : ''}${location.hash || ''}`);
    }
  }

  /** Re-route the latest value of every wired source port (emits that preceded the wiring). */
  function replay() {
    wires.forEach((w) => {
      const key = `${w.sourceBlock}:${w.sourcePort}`;
      if (key in last) deliver(w.targetBlock, w.targetPort, applyTransform(last[key], w.transform));
    });
  }

  /** Set the wiring payload for this page without notifying anyone. */
  function setWiring(json) {
    const ctx = context();
    wires = pageWires(json, ctx);
    bindingRows = pageBindings(json, ctx);
    applied = json || {};
  }

  /**
   * (Re)apply a wiring payload for the current page: rebind wires + binding
   * rows, re-notify bound blocks, replay latest values, re-hydrate URL state.
   * (Wiring Studio save hook.)
   */
  function applyWiring(json) {
    setWiring(json);
    Object.keys(bindingHandlers).forEach((id) => {
      if (blocks[id]) bindingHandlers[id](binding(id));
    });
    replay();
    hydrateFromUrl();
  }

  /**
   * Boot, after the page's blocks are decorated. `options.wiring` passes the
   * payload the page already fetched (no second request); without it,
   * `/config/wiring.json` is fetched only when the page has wired blocks.
   * A payload already applied (same object) is not re-announced to blocks.
   */
  async function start(options = {}) {
    let { wiring } = options;
    if (wiring === undefined) {
      if (!hasDynamicBlocks()) { markStarted(); return; }
      wiring = await fetchWiring({ fetch: opts.fetch, location });
    }
    started = true;
    markStarted();
    if (!wiring) return;
    if (wiring !== applied) {
      applyWiring(wiring);
      return;
    }
    replay();
    hydrateFromUrl();
  }

  /** Re-fetch the wiring document and rebind live. */
  async function reload() {
    const wiring = await fetchWiring({ fetch: opts.fetch, location });
    if (wiring) applyWiring(wiring);
    return wiring;
  }

  return {
    blocks,
    register,
    on,
    onBinding,
    deliver,
    emit,
    binding,
    lastValue,
    setWiring,
    applyWiring,
    start,
    reload,
    context,
    urlState,
    wiresFrom,
    wiresTo,
    /** Beacon: resolves once `start()` ran (the wiring, if any, is applied). */
    whenStarted: () => startedPromise,
    get started() { return started; },
    get wiring() { return applied; },
  };
}

// Publish the page singleton (browser only). Inert until blocks register.
if (typeof window !== 'undefined') {
  window.hlx = window.hlx || {};
  if (!window.hlx.blockBus) window.hlx.blockBus = createBlockBus();
}
