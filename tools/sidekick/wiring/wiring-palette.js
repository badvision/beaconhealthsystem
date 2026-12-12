/**
 * Wiring Studio palette (Sidekick `isPalette` plugin, ./index.html).
 * Adapted from badvision/smb-eds-template (tools/sidekick/wiring/wiring-palette.js).
 *
 * Beacon: the graph is built from the previewed wiring sheet (repo copy
 * first on localhost) plus the page itself: its `template` metadata scopes
 * template rows, binding rows give the wiring-created blocks, and authored
 * blocks whose module exports `wiringPorts` are listed with the same
 * `<name>-<n>` ids the page runtime assigns (header/footer chrome first/last).
 */
import {
  pageBindings, assignBlockIds, blockNameOf, wiringUrls, pagePathFor,
} from '../../../scripts/block-bus.js';
import {
  parsePaletteUrl, createStudio, createWiringSaver, createCanvas, pageInfoFromHtml,
  withSiteDefaults, WIRING_PATH, WiringConflictError,
} from './wiring-studio.js';

async function previewResponse(url, fetchImpl) {
  const res = await fetchImpl(url, { cache: 'no-cache', signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`Preview ${url.pathname} could not load (HTTP ${res.status})`);
  return res;
}

/** Wiring document from the palette origin: first URL that answers wins. */
async function previewWiring(url, fetchImpl) {
  const urls = wiringUrls(url);
  let lastError = null;
  for (let i = 0; i < urls.length; i += 1) {
    try {
      // eslint-disable-next-line no-await-in-loop
      const res = await previewResponse(new URL(urls[i], url), fetchImpl);
      // eslint-disable-next-line no-await-in-loop
      return await res.json();
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error(`Preview /${WIRING_PATH} could not load`);
}

const defaultLoadBlock = (name) => import(`../../../blocks/${encodeURIComponent(name)}/${encodeURIComponent(name)}.js`);

/**
 * Load the palette graph for the referrer page.
 * @param {string|URL} input palette URL
 * @param {Function} [fetchImpl]
 * @param {{loadBlock?:(name:string)=>Promise<object>}} [deps]
 * @returns {Promise<{wiring:object, blocks:object[], template:string, ctx:object}>}
 */
// eslint-disable-next-line import/prefer-default-export
export async function loadPalette(input, fetchImpl = globalThis.fetch, deps = {}) {
  const url = input instanceof URL ? input : new URL(input);
  const loadBlock = deps.loadBlock || defaultLoadBlock;
  const ctx = parsePaletteUrl(url);
  ctx.docPath = pagePathFor(ctx.docPath, url.hostname);
  const wiring = await previewWiring(url, fetchImpl);

  // The page HTML gives the template metadata and the authored blocks.
  let info = { template: '', names: [] };
  try {
    const pagePath = ctx.docPath === '/' ? '/' : ctx.docPath;
    const res = await previewResponse(new URL(pagePath, url), fetchImpl);
    info = pageInfoFromHtml(await res.text());
  } catch {
    // a page that cannot be read still shows its wiring-created blocks
  }

  const bindings = pageBindings(wiring, { path: ctx.docPath, template: info.template });
  const bound = [...new Set(bindings.map(({ blockId }) => blockId).filter(Boolean))];
  const authoredNames = ['header', ...info.names, 'footer'];
  const authoredIds = assignBlockIds(authoredNames, bound);
  const candidates = [
    ...bound.map((id) => ({ id, name: blockNameOf(id), bound: true })),
    ...authoredNames.map((name, i) => ({ id: authoredIds[i], name, bound: false })),
  ];
  const modules = new Map();
  const resolved = await Promise.all(candidates.map(async (c) => {
    if (!modules.has(c.name)) modules.set(c.name, loadBlock(c.name).catch(() => null));
    const mod = await modules.get(c.name);
    const ports = mod && mod.wiringPorts;
    if (!ports && !c.bound) return null; // authored blocks without ports are not wireable
    return { id: c.id, name: c.name, ports: ports || { inputs: [], outputs: [] } };
  }));
  return {
    wiring, blocks: resolved.filter(Boolean), template: info.template, ctx,
  };
}

async function startPalette() {
  const url = new URL(window.location.href);
  const status = document.getElementById('eds-status');
  const context = document.getElementById('eds-context');
  const theme = url.searchParams.get('theme');
  if (theme) document.body.dataset.theme = theme;
  const setStatus = (text) => { status.textContent = text; };
  setStatus('Loading preview wiring…');

  try {
    const {
      wiring, blocks, template, ctx,
    } = await loadPalette(url);
    withSiteDefaults(ctx);
    context.textContent = `${ctx.org}/${ctx.site} · ${ctx.ref} · ${ctx.docPath}${template ? ` · ${template}` : ''}`;
    const studio = createStudio(ctx);
    const save = createWiringSaver(studio, wiring);

    const commit = async (json, action) => {
      setStatus(`Saving (${action})…`);
      try {
        try {
          await save(json);
        } catch (error) {
          if (!(error instanceof WiringConflictError)) throw error;
          // eslint-disable-next-line no-alert
          if (!window.confirm('The DA source for /config/wiring.json no longer exists.\nRecreate it from the wiring you edited?')) {
            setStatus('Save cancelled (DA source missing)');
            return;
          }
          await save(json, { force: true });
        }
      } catch (error) {
        setStatus(`Save failed: ${error.message}`);
        return;
      }
      try {
        // Reflect in the host page's block bus immediately (same-origin
        // parent); a cross-origin host simply relies on the preview.
        const bus = window.parent && window.parent.hlx && window.parent.hlx.blockBus;
        if (bus && typeof bus.applyWiring === 'function') bus.applyWiring(json);
      } catch { /* cross-origin host */ }
      try {
        setStatus('Previewing…');
        await studio.preview([WIRING_PATH]);
        setStatus('Saved · preview requested');
      } catch (error) {
        setStatus(`Saved to DA, but preview failed: ${error.message}`);
      }
    };

    let pending = Promise.resolve();
    const canvas = createCanvas(document.getElementById('eds-canvas-host'), {
      mode: 'schematic',
      pagePath: ctx.docPath,
      pageTemplate: template,
      onChange: (json, action) => { pending = pending.then(() => commit(json, action)); },
    });
    canvas.setBlocks(blocks);
    canvas.setWiring(wiring);
    setStatus(blocks.length
      ? `Ready · ${blocks.length} block${blocks.length === 1 ? '' : 's'} · ${ctx.docPath}`
      : 'No wireable blocks on this page yet.');
  } catch (error) {
    setStatus(`Error: ${error.message}`);
  }
}

if (typeof document !== 'undefined' && document.getElementById('eds-canvas-host')) startPalette();
