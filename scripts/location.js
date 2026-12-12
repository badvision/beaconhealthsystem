/**
 * location.js — the visitor's ZIP code (`location` wire value `{ zip }`).
 *
 * Transport is the block bus (`header-1` outputs `location`); the ZIP is also persisted in
 * localStorage `beacon-location-zip` as state, so the header restores it on every page and
 * emits it once. The ordering helpers are an approximation: there is no geocoder, so ZIPs
 * are compared numerically (same ZIP, then same 3-digit sectional centre, then numeric
 * distance), which keeps nearby northern Indiana / southwest Michigan ZIPs together.
 */

export const LOCATION_STORAGE_KEY = 'beacon-location-zip';
export const ZIP_RE = /^\d{5}$/;

/** A valid 5-digit ZIP or ''. */
export function cleanZip(value) {
  const zip = `${value || ''}`.trim().slice(0, 5);
  return ZIP_RE.test(zip) ? zip : '';
}

/** The ZIP of a `location` wire value (`{ zip }`, `{ postalCode }` or a plain string). */
export function zipOf(value) {
  if (!value) return '';
  if (typeof value === 'string' || typeof value === 'number') return cleanZip(value);
  return cleanZip(value.zip || value.postalCode || value.postal_code || '');
}

/** The persisted ZIP ('' when none or storage is unavailable). */
export function readStoredZip(key = LOCATION_STORAGE_KEY, storage = globalThis.localStorage) {
  try {
    return cleanZip(storage && storage.getItem(key));
  } catch (e) {
    return '';
  }
}

/** Persists (or clears) the ZIP. */
export function storeZip(zip, key = LOCATION_STORAGE_KEY, storage = globalThis.localStorage) {
  try {
    if (!storage) return;
    if (zip) storage.setItem(key, zip);
    else storage.removeItem(key);
  } catch (e) { /* storage unavailable: in-page state only */ }
}

/** The last US ZIP in a text (address line, maps link): "South Bend, IN 46601" → 46601. */
export function zipFromText(text) {
  const decoded = (() => {
    try {
      return decodeURIComponent(`${text || ''}`);
    } catch (e) {
      return `${text || ''}`;
    }
  })();
  // a 5-digit run not inside a longer number (text nodes are often glued: "49010Learn More")
  const matches = decoded.match(/(?<!\d)\d{5}(?:-\d{4})?(?!\d)/g);
  return matches ? matches[matches.length - 1].slice(0, 5) : '';
}

/**
 * Distance score between two ZIPs (lower = nearer): 0 same ZIP, then same sectional
 * centre (first 3 digits), then numeric difference. Unknown ZIPs sort last.
 */
export function zipDistance(a, b) {
  const x = cleanZip(a);
  const y = cleanZip(b);
  if (!x || !y) return Number.POSITIVE_INFINITY;
  if (x === y) return 0;
  const diff = Math.abs(Number(x) - Number(y));
  return x.slice(0, 3) === y.slice(0, 3) ? diff : 100000 + diff;
}

/**
 * Items ordered nearest-first to a ZIP; stable for equal distances (authored order kept).
 * Without a valid ZIP the original order is returned.
 * @param {Array} items
 * @param {string} zip visitor ZIP
 * @param {(item:any)=>string} getZip the item's ZIP
 */
export function sortByZip(items, zip, getZip) {
  const target = cleanZip(zip);
  if (!target) return [...items];
  return items
    .map((item, index) => ({ item, index, d: zipDistance(target, getZip(item)) }))
    .sort((p, q) => (p.d === q.d ? p.index - q.index : p.d - q.d))
    .map((x) => x.item);
}
