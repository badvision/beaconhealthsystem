/* eslint-disable */
/* global WebImporter */

/**
 * cards-icon parser.
 * Two-column cards table (library Cards convention, blocks/cards-icon README), one row per card:
 *   [icon image] | [linked heading, text, optional CTA].
 * One repeating-unit selector covers every instance shape (UNIT_SEL, first matching unit wins):
 *  - boxed-2: homepage quick actions div.common-action-items > a.action-item
 *    (div.icon-section img or Font Awesome <i> + div.service-section label). The whole tile is a
 *    link; it is rebuilt on the heading. Font Awesome Pro glyphs are licensed and not migrated:
 *    such cards keep an empty icon cell (the block decorates icon-less cards).
 *  - boxed: condition tiles slider div.condition-tiles > div.condition-ind-tile (slick clones
 *    .slick-cloned skipped, dots/arrows ignored): a > img.specialty-icon, h3 > a, p,
 *    a.learn-more CTA (its <i> arrow is dropped).
 */

// + community foundation tiles (.foundation-tile .up-tile: icon link | h3 link + p) -> tileRow
const UNIT_SEL = 'a.action-item, div.condition-ind-tile, .action-item, .condition-ind-tile, .foundation-tile .up-tile';

function clean(t) {
  return (t || '').replace(/\s+/g, ' ').trim();
}

function usableHref(a) {
  const href = a && a.getAttribute('href');
  return href && href !== '#' && !href.startsWith('javascript:') ? href : '';
}

function link(document, href, text) {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = clean(text);
  return a;
}

function heading(document, text, href) {
  const h = document.createElement('h3');
  if (href) h.append(link(document, href, text));
  else h.textContent = clean(text);
  return h;
}

function icon(document, unit) {
  const src = unit && unit.querySelector('img[src]');
  if (!src) return '';
  const img = document.createElement('img');
  img.src = src.getAttribute('src');
  img.alt = src.getAttribute('alt') || '';
  return img;
}

/** Quick-action tile: icon + plain label, the tile itself (or an inner link) is the target. */
function actionRow(document, unit) {
  const label = unit.querySelector('.service-section');
  const text = clean(label ? label.textContent : unit.textContent);
  if (!text) return null;
  const target = unit.matches('a[href]') ? unit : (unit.closest('a[href]') || unit.querySelector('a[href]'));
  return [icon(document, unit.querySelector('.icon-section') || unit), [heading(document, text, usableHref(target))]];
}

/** Condition tile: icon, linked heading, text, Learn more CTA. */
function tileRow(document, unit) {
  const h = unit.querySelector('h1, h2, h3, h4, h5, h6');
  const body = [];
  if (h && clean(h.textContent)) body.push(heading(document, h.textContent, usableHref(h.querySelector('a[href]'))));
  unit.querySelectorAll('p').forEach((p) => {
    if (!clean(p.textContent)) return;
    const out = document.createElement('p');
    out.textContent = clean(p.textContent);
    body.push(out);
  });
  const cta = unit.querySelector('a.learn-more[href]');
  if (cta && clean(cta.textContent)) {
    const p = document.createElement('p');
    p.append(link(document, cta.getAttribute('href'), cta.textContent));
    body.push(p);
  }
  return body.length ? [icon(document, unit), body] : null;
}

export default function parse(element, { document }) {
  const units = [...element.querySelectorAll(UNIT_SEL)]
    .filter((u) => !u.closest('.slick-cloned'))
    .filter((u, i, all) => !all.some((o) => o !== u && o.contains(u)));

  const cells = units
    .map((u) => (u.matches('.condition-ind-tile, .up-tile') ? tileRow(document, u) : actionRow(document, u)))
    .filter(Boolean);
  if (!cells.length) return;

  // option from the DOM: quick actions -> boxed-2, condition tiles -> boxed
  let name = 'cards-icon';
  if (units.some((u) => u.matches('.action-item'))) name = 'cards-icon (boxed-2)';
  else if (units.some((u) => u.matches('.condition-ind-tile'))) name = 'cards-icon (boxed)';

  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
