/* eslint-disable */
/* global WebImporter */

/**
 * location-personalize parser.
 * Source: homepage 'Personalize Your Experience' widget (div.location-overwrite):
 *   div.location-info (h4 + p with Privacy Policy link) | div.location-form (form#city-state-zip:
 *   input#location-input placeholder + a.button 'Set My Location').
 * Rows (blocks/location-personalize README):
 *   1. heading + intro text (links kept)
 *   then a Button | label config row (the source's visible button text). The input placeholder
 *   ('Enter your zip code') equals the block default and is an attribute, not page text, so no
 *   Placeholder row is emitted; every other label keeps the block default.
 */

function clean(t) {
  return (t || '').replace(/\s+/g, ' ').trim();
}

export default function parse(element, { document }) {
  const info = element.querySelector('.location-info') || element;
  const intro = [];
  info.querySelectorAll('h1, h2, h3, h4, h5, h6, p').forEach((n) => {
    if (intro.some((x) => x.contains(n))) return;
    if (n.closest('form')) return;
    if (!clean(n.textContent)) return;
    intro.push(n);
  });

  const cells = [];
  if (intro.length) cells.push([intro]);

  const form = element.querySelector('.location-form, form');
  if (form) {
    const button = form.querySelector('a.button, button, input[type="submit"]');
    const label = button ? clean(button.textContent || button.getAttribute('value')) : '';
    // key | value row: readKeyValueRows() reads it as config.button
    if (label) cells.push(['Button', label]);
  }

  if (!cells.length) return;
  const block = WebImporter.Blocks.createBlock(document, { name: 'location-personalize', cells });
  element.replaceWith(block);
}
