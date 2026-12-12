/* eslint-disable */
/* global WebImporter */

/**
 * Wiring slots (Wire Blocks Phase C, docs/wiring.md).
 *
 * Dynamic blocks (event-filter/event-list, news-filter/article-list, search-box,
 * newsletter-signup) are created at runtime from `/config/wiring.json` bindings, so the
 * importer no longer writes their block tables. A parser puts a slot where the block was:
 * a placeholder holding the block names + config. The `beacon-wiring` transformer
 * (afterMetadata) removes every slot, drops a section that only held the slot, and records
 * the slot position and section style in the page report (`report.wiring`), from which
 * `tools/importer/wiring/gen-wiring.mjs` writes the sheet.
 */

export const SLOT_ATTR = 'data-wiring-slot';
export const SIDEBAR_ATTR = 'data-wiring-sidebar';

/**
 * @param {Document} document
 * @param {{name: string, classes?: string, config?: object}[]} blocks blocks this slot creates
 *   (in layout order; blocks of one slot share one wiring section)
 * @returns {Element} the placeholder
 */
export function wiringSlot(document, blocks) {
  const div = document.createElement('div');
  const clean = blocks.map((b) => {
    const config = {};
    Object.entries(b.config || {}).forEach(([k, v]) => {
      if (v !== undefined && v !== null && `${v}`.trim() !== '') config[k] = `${v}`.trim();
    });
    return { name: b.name, classes: (b.classes || '').trim(), config };
  });
  div.setAttribute(SLOT_ATTR, JSON.stringify({ blocks: clean }));
  div.textContent = 'wiring-slot';
  return div;
}

/**
 * Page metadata a wiring row reads with `{meta:<name>}` (e.g. Venue on /venue/ pages).
 * The beacon-wiring transformer adds it to the metadata block when the page has none.
 */
export function addWiringMeta(params, name, value) {
  if (!params || !value) return;
  params.wiringMeta = params.wiringMeta || {};
  if (!params.wiringMeta[name]) params.wiringMeta[name] = `${value}`.trim();
}
