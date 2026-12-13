/* eslint-disable */
/* global WebImporter */

/**
 * columns-tiles parser (default, band layout).
 * Source: raw-HTML tile grid in the main column, e.g. div.mission-grid-container >
 * div.mission-grid-tile (mission / service goals / values), each tile holding heading(s),
 * text and lists.
 * Output: every tile is one cell; tiles are grouped into bands (rows) the way the source lays
 * them out: a full-width first tile (div.mission-tile, or the first tile when the count is odd)
 * forms its own band, the remaining tiles pair up two per band. Every row has two cells (the
 * convention wants equal column counts); the block ignores empty cells, so a padded single
 * tile still renders as a full-width band.
 */

const BLOCK_SEL = 'h1, h2, h3, h4, h5, h6, p, ul, ol, blockquote, table, hr';

function clean(t) {
  return (t || '').replace(/[\s ]+/g, ' ').trim();
}

function image(document, i) {
  const img = document.createElement('img');
  img.src = i.getAttribute('src') || i.getAttribute('data-src') || '';
  img.alt = i.getAttribute('alt') || '';
  return img;
}

/** Tile content in document order. */
function tileContent(document, tile) {
  const out = [];
  const walk = (node) => {
    [...node.children].forEach((el) => {
      if (['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(el.tagName)) return;
      if (el.matches('img')) {
        if (el.getAttribute('src') || el.getAttribute('data-src')) out.push(image(document, el));
        return;
      }
      if (el.matches('iframe, video')) {
        const source = el.querySelector('source[src]');
        const src = el.getAttribute('src') || el.getAttribute('data-src') || (source && source.getAttribute('src'));
        if (src) {
          const p = document.createElement('p');
          const a = document.createElement('a');
          a.href = src.startsWith('//') ? `https:${src}` : src;
          a.textContent = a.href;
          p.append(a);
          out.push(p);
        }
        return;
      }
      if (el.matches(BLOCK_SEL)) {
        if (el.tagName === 'HR' || clean(el.textContent) || el.querySelector('img')) out.push(el);
        return;
      }
      if (el.matches('a[href]') && clean(el.textContent)) {
        const p = document.createElement('p');
        const a = document.createElement('a');
        a.href = el.getAttribute('href');
        a.textContent = clean(el.textContent);
        p.append(a);
        out.push(p);
        return;
      }
      if (el.tagName === 'DIV' && !el.querySelector(`${BLOCK_SEL}, img, iframe, video, a, div`) && clean(el.textContent)) {
        const p = document.createElement('p');
        p.textContent = clean(el.textContent);
        out.push(p);
        return;
      }
      walk(el);
    });
  };
  walk(tile);
  return out;
}

export default function parse(element, { document }) {
  const root = element.matches('.mission-grid-container') ? element
    : (element.querySelector('.mission-grid-container') || element);
  let tiles = [...root.querySelectorAll(':scope > .mission-grid-tile')];
  if (!tiles.length) tiles = [...root.querySelectorAll('.mission-grid-tile')];
  if (!tiles.length) tiles = [...root.children].filter((c) => c.tagName === 'DIV');

  const tileCells = tiles
    .map((t) => ({ el: t, content: tileContent(document, t) }))
    .filter((t) => t.content.length);
  if (!tileCells.length) {
    const all = tileContent(document, root);
    if (!all.length) return;
    tileCells.push({ el: root, content: all });
  }

  const rows = [];
  let rest = tileCells;
  const first = tileCells[0];
  if (tileCells.length === 1 || first.el.classList.contains('mission-tile') || tileCells.length % 2 === 1) {
    rows.push([first.content, '']);
    rest = tileCells.slice(1);
  }
  for (let i = 0; i < rest.length; i += 2) {
    rows.push([rest[i].content, rest[i + 1] ? rest[i + 1].content : '']);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-tiles', cells: rows });
  element.replaceWith(block);
}
