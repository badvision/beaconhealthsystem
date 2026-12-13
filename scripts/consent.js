/**
 * consent.js — consent on the block bus. Gate adapted from badvision/smb-eds-template
 * (blocks/consent-embed).
 *
 * Source: `consent-1` (name `consent`, output `consentState`), registered by
 * `publishConsent()` (scripts.js before the bus starts, and consent-check.js) and drawn
 * in the Wire Blocks overlay on the page `<footer>`.
 *   consentState = { consented, decided, categories: ['functional', ...], source }
 *
 * Beacon has no consent manager yet: scripts/consent-check.js is a stand-in that declines
 * by default. Its default is NOT a visitor decision (`decided: false`), so embeds keep
 * loading as before. Only an explicit decision gates them: `?consent=decline` (or a future
 * CMP calling `publishConsent(bus, { categories })`). Marketing embeds (YouTube, Vimeo,
 * Facebook, Blackbaud, Google Docs/Sheets/Drive/Calendar) then wait behind a
 * "Load content" placeholder. Functional embeds (Google Maps, same-site and other hosts)
 * always load.
 *
 * Consumers: embeds wired `consent-1.consentState → <embed>-<n>.consentState`. An embed
 * without that wire never receives a decision and loads as before.
 */

export const CONSENT_SOURCE_ID = 'consent-1';
export const consentPorts = { inputs: [], outputs: ['consentState'] };
export const CONSENT_CATEGORIES = ['functional', 'analytics', 'marketing'];

/** How long a gate waits for the bus before treating "no decision" as "load as before". */
const BUS_WAIT_MS = 3000;

/**
 * Consent state from the query string (the stand-in consent check):
 *   ?consent=accept|true|yes|1   → every category
 *   ?consent=decline|false|no|0  → functional only
 *   ?consent=marketing,analytics → functional + the listed categories
 *   absent                       → { decided: false } (no decision; embeds load as before)
 */
export function readConsent(search = '') {
  const raw = new URLSearchParams(search).get('consent');
  if (raw === null) {
    return {
      consented: false, decided: false, categories: ['functional'], source: 'default',
    };
  }
  const value = raw.trim().toLowerCase();
  if (['accept', 'true', '1', 'yes'].includes(value)) {
    return {
      consented: true, decided: true, categories: [...CONSENT_CATEGORIES], source: 'query',
    };
  }
  const listed = value.split(',').map((v) => v.trim()).filter((v) => CONSENT_CATEGORIES.includes(v));
  const categories = [...new Set(['functional', ...listed])];
  return {
    consented: categories.length === CONSENT_CATEGORIES.length,
    decided: true,
    categories,
    source: 'query',
  };
}

const MARKETING_HOSTS = [
  /(^|\.)youtube(-nocookie)?\.com$/, /^youtu\.be$/, /(^|\.)vimeo\.com$/,
  /(^|\.)facebook\.com$/, /(^|\.)fb\.watch$/,
  /(^|\.)blackbaud(hosting)?\.com$/,
  /^(docs|drive|calendar|sheets)\.google\.com$/,
];

/**
 * Consent category of an embed URL: `marketing` for video/social/fundraising/Google Docs
 * hosts, `functional` for everything else (maps, same-site, unknown hosts — as before).
 */
export function embedCategory(href) {
  let host = '';
  try {
    host = new URL(href, 'https://www.beaconhealthsystem.org').hostname.toLowerCase();
  } catch (e) {
    return 'functional';
  }
  if (host === 'maps.google.com' || (host.endsWith('google.com') && /\/maps/.test(href))) return 'functional';
  return MARKETING_HOSTS.some((re) => re.test(host)) ? 'marketing' : 'functional';
}

/**
 * May an embed of `category` load under `state`? Functional always; no decision yet
 * (no state, or the stand-in default) loads as before; otherwise the category must be
 * among the consented ones.
 */
export function consentAllows(state, category) {
  const cat = `${category || 'functional'}`.toLowerCase();
  if (cat === 'functional') return true;
  if (!state || typeof state !== 'object' || !state.decided) return true;
  return Array.isArray(state.categories) && state.categories.includes(cat);
}

let published = null;

/**
 * Registers the `consent-1` source and emits the current consent state (only when it
 * changed). Safe to call repeatedly.
 * @param {object} [bus] block bus (default: the page bus)
 * @param {object} [state] explicit state (a consent manager); default: readConsent(URL)
 */
export function publishConsent(bus = globalThis.window?.hlx?.blockBus, state = null) {
  if (!bus) return null;
  const next = state || readConsent(globalThis.window?.location?.search || '');
  if (!bus.blocks[CONSENT_SOURCE_ID]) {
    const host = globalThis.document?.querySelector('body > footer');
    if (host && !host.hasAttribute('data-wiring-block-id')) {
      host.setAttribute('data-wiring-block-id', CONSENT_SOURCE_ID);
    }
    bus.register(CONSENT_SOURCE_ID, 'consent', consentPorts);
  }
  const key = JSON.stringify(next);
  if (key !== published) {
    published = key;
    bus.emit(CONSENT_SOURCE_ID, 'consentState', next);
  }
  return next;
}

/** Placeholder shown while a marketing embed waits for consent. */
function renderPlaceholder(frame, { label, category, onLoad }) {
  const doc = frame.ownerDocument;
  const placeholder = doc.createElement('div');
  placeholder.className = 'consent-placeholder';
  const title = doc.createElement('p');
  title.className = 'consent-placeholder-label';
  title.textContent = label || 'Embedded content';
  const note = doc.createElement('p');
  note.className = 'consent-placeholder-note';
  note.textContent = `This ${category} content is loaded only after you allow it.`;
  const button = doc.createElement('button');
  button.type = 'button';
  button.className = 'button secondary consent-placeholder-button';
  button.textContent = 'Load content';
  button.addEventListener('click', onLoad);
  placeholder.append(title, note, button);
  frame.replaceChildren(placeholder);
  return placeholder;
}

/**
 * A consent gate for one embed.
 *   const gate = consentGate({ id, frame, url, label, load });
 *   gate.request(); // when the embed would load today (visible, poster click, ...)
 * `load()` runs at most once: when allowed, after "Load content", or when a later
 * `consentState` allows the category.
 * @param {object} opts
 * @param {object} [opts.wire] the embed's wiring handle (scripts/wiring.js
 *   `wiringHandle`; input `consentState`)
 * @param {Element} opts.frame element that receives the placeholder
 * @param {string} opts.url embed URL (category source)
 * @param {string} [opts.category] override (`functional`/`analytics`/`marketing`)
 * @param {string} [opts.label] placeholder title
 * @param {Function} opts.load loads the embed
 * @param {object} [opts.bus] the page bus (default: the handle's)
 */
export function consentGate({
  wire, frame, url, category, label, load, bus = wire?.bus || globalThis.window?.hlx?.blockBus,
}) {
  const cat = `${category || embedCategory(url)}`.trim().toLowerCase() || 'functional';
  let state;
  let requested = false;
  let loaded = false;
  let waiting = false;

  const doLoad = () => {
    if (loaded) return;
    loaded = true;
    load();
  };

  const evaluate = (settled) => {
    if (loaded || !requested) return;
    if (cat === 'functional') { doLoad(); return; }
    if (state === undefined && !settled && bus && !bus.started) {
      if (waiting) return;
      waiting = true;
      const timeout = new Promise((resolve) => { setTimeout(resolve, BUS_WAIT_MS); });
      Promise.race([bus.whenStarted ? bus.whenStarted() : null, timeout])
        .then(() => { waiting = false; evaluate(true); });
      return;
    }
    if (consentAllows(state, cat)) doLoad();
    else if (!frame.querySelector('.consent-placeholder')) {
      renderPlaceholder(frame, { label, category: cat, onLoad: doLoad });
    }
  };

  if (wire) {
    wire.on('consentState', (value) => {
      state = value;
      evaluate(true);
    });
  }

  return {
    category: cat,
    request() {
      requested = true;
      evaluate(false);
    },
    get loaded() { return loaded; },
  };
}

/** Ports of a block that hosts consent-gated embeds. */
export const embedPorts = { inputs: ['consentState'], outputs: ['embedLoaded'] };

/**
 * Gates an inline embed of a content block (columns-media, columns-tiles): `register`
 * (scripts/wiring.js `wiringHandle`) registers the block as `<name>-<n>` with
 * {@link embedPorts} (only blocks that actually hold an embed register), then adds the
 * element built by `build()` to
 * `frame` once consent allows. Requested immediately: the iframe itself stays lazy.
 * @returns {object} the gate
 */
export function gateInlineEmbed({
  block, name, frame, url, label, build, register,
}) {
  const wire = register ? register(block, name, embedPorts) : null;
  const gate = consentGate({
    wire,
    frame,
    url,
    label,
    load: () => {
      const el = build();
      if (!el) return;
      el.addEventListener('load', () => {
        if (wire) wire.emit('embedLoaded', { url });
      }, { once: true });
      frame.replaceChildren(el);
    },
  });
  gate.request();
  return gate;
}
