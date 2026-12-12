/**
 * Floating "Wire Blocks" control — the visible, clickable affordance for the
 * in-page wiring overlay (`tools/sidekick/wiring/wiring-overlay.js`).
 * Adapted from badvision/smb-eds-template (scripts/wiring-control.js).
 *
 * Mounts one small pill button (bottom-right, inside its own Shadow DOM so
 * no site CSS is involved) that:
 *   - toggles the overlay via the overlay module's `init()` (same entry point
 *     the Sidekick "Wire Blocks" button uses),
 *   - keeps the URL in sync: open => `#wiring-overlay` hash (replaceState),
 *     closed => hash removed; opens on load for that hash (deep link) and
 *     follows back/forward hash navigation,
 *   - stays in sync with toggles from ANY source (Sidekick button, Esc) via
 *     the `wiring-overlay-state` event the overlay dispatches,
 *   - is a real <button> with aria-expanded + a visible focus ring.
 *
 * WHO SEES IT (Beacon decision): the template mounts the pill on every page;
 * here it is gated behind authoring signals so published-site visitors never
 * see it: the local dev server, preview hosts (`*.aem.page`, `*.hlx.page`),
 * the `#wiring-overlay` deep link, or the AEM Sidekick being present (it may
 * appear later: `sidekick-ready` mounts the pill then). On `*.aem.live` and
 * the production domain a visitor without Sidekick sees nothing.
 *
 * DISABLING: `data-wiring-hidden` on <body> or <html> → never mounts.
 * Zero side effects on import.
 */

/** URL hash that mirrors the overlay's open state. */
export const WIRING_HASH = '#wiring-overlay';

/** Event name the overlay dispatches on open/close (see wiring-overlay.js). */
export const STATE_EVENT = 'wiring-overlay-state';

const PILL_CSS = `
:host { all: initial; }
.eds-wiring-control {
  position: fixed; right: 16px; bottom: 16px; z-index: 2147483001;
  display: inline-flex; align-items: center; gap: 8px; padding: 9px 16px;
  border: 1px solid rgb(148 163 184 / 35%); border-radius: 999px;
  background: #0f172a; color: #e2e8f0;
  font: 600 12.5px/1 system-ui, -apple-system, "Segoe UI", sans-serif;
  cursor: pointer; box-shadow: 0 4px 16px rgb(2 6 23 / 50%);
  transition: background-color 0.15s ease;
}
.eds-wiring-control::before {
  content: ""; width: 8px; height: 8px; border-radius: 50%;
  background: #38bdf8; box-shadow: 0 0 0 3px rgb(56 189 248 / 25%);
}
.eds-wiring-control:hover { background: #1e293b; }
.eds-wiring-control[aria-expanded="true"] { background: #0e7490; border-color: rgb(103 232 249 / 40%); }
.eds-wiring-control[aria-expanded="true"]::before { background: #67e8f9; box-shadow: 0 0 0 3px rgb(103 232 249 / 30%); }
.eds-wiring-control:focus-visible { outline: 2px solid #38bdf8; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .eds-wiring-control { transition: none; } }
`;

const hiddenOn = (el) => Boolean(el) && typeof el.hasAttribute === 'function'
  && el.hasAttribute('data-wiring-hidden');

/**
 * Why the control may show on this page, or null for a plain visitor.
 * @returns {?('local'|'preview'|'deep-link'|'sidekick')}
 */
export function authoringSignal(win, doc) {
  const loc = (win && win.location) || {};
  const host = String(loc.hostname || '').toLowerCase();
  if (['localhost', '127.0.0.1', '[::1]', '::1'].includes(host)) return 'local';
  if (/\.(aem|hlx)\.page$/.test(host)) return 'preview';
  if (loc.hash === WIRING_HASH) return 'deep-link';
  if (doc && typeof doc.querySelector === 'function'
    && doc.querySelector('aem-sidekick, helix-sidekick')) return 'sidekick';
  return null;
}

/**
 * Mount the floating toggle button on <body>.
 * @param {object} deps injectable for tests: `document`, `window`, `loadOverlay`,
 *   `force` (skip the authoring-signal gate)
 * @returns {?HTMLElement} the button, or null when disabled / no body / no signal
 */
export function mountWiringControl(deps = {}) {
  const doc = deps.document || (typeof document !== 'undefined' ? document : null);
  if (!doc || !doc.body) return null;
  if (hiddenOn(doc.body) || hiddenOn(doc.documentElement)) return null;
  const win = deps.window || (typeof window !== 'undefined' ? window : null);

  if (!deps.force && !authoringSignal(win, doc)) {
    // A visitor without Sidekick: mount only if the Sidekick shows up later.
    if (typeof doc.addEventListener === 'function') {
      doc.addEventListener('sidekick-ready', () => {
        mountWiringControl({ ...deps, force: true });
      }, { once: true });
    }
    return null;
  }
  if (doc.querySelector && doc.querySelector('eds-wiring-control')) return null;

  const loadOverlay = deps.loadOverlay
    || (() => import('../tools/sidekick/wiring/wiring-overlay.js'));

  // Hyphenated tag: attachShadow works without registering a custom element.
  const host = doc.createElement('eds-wiring-control');
  const root = typeof host.attachShadow === 'function' ? host.attachShadow({ mode: 'open' }) : host;
  const style = doc.createElement('style');
  style.textContent = PILL_CSS;

  const button = doc.createElement('button');
  button.type = 'button';
  button.className = 'eds-wiring-control';
  button.textContent = 'Wire Blocks';
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-label', 'Wire Blocks — show or hide the block wiring graph');
  root.append(style, button);

  let open = false;
  let pending = null; // coalesce rapid clicks into one overlay transition

  /** Reflect the overlay's state in the button + URL (idempotent). */
  const sync = (nowOpen) => {
    open = nowOpen;
    button.setAttribute('aria-expanded', String(nowOpen));
    if (!win || !win.location || !win.history) return;
    const { pathname = '', search = '', hash = '' } = win.location;
    if (nowOpen && hash !== WIRING_HASH) {
      win.history.replaceState(null, '', `${pathname}${search}${WIRING_HASH}`);
    } else if (!nowOpen && hash === WIRING_HASH) {
      win.history.replaceState(null, '', `${pathname}${search}`);
    }
  };

  const toggle = () => {
    if (pending) return pending;
    pending = (async () => {
      try {
        const mod = await loadOverlay();
        return sync(await mod.init());
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('Wire Blocks overlay failed to load', err);
        return sync(false);
      } finally {
        pending = null;
      }
    })();
    return pending;
  };

  button.addEventListener('click', () => { toggle(); });

  if (typeof doc.addEventListener === 'function') {
    doc.addEventListener(STATE_EVENT, (e) => {
      sync(Boolean(e && e.detail && e.detail.open));
    });
  }

  if (win && typeof win.addEventListener === 'function') {
    if (win.location.hash === WIRING_HASH) toggle();
    win.addEventListener('hashchange', () => {
      if ((win.location.hash === WIRING_HASH) !== open) toggle();
    });
  }

  doc.body.append(host);
  return button;
}

export default {
  mountWiringControl, authoringSignal, WIRING_HASH, STATE_EVENT,
};
