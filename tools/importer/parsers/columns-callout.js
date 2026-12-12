/* eslint-disable */
/* global WebImporter */

/**
 * columns-callout parser.
 * Source: #inspire-row-4col (WPBakery row: 2 outer columns x 2 inner columns =
 * [icon + heading + text/link] [photo] [quote icon + quote + attribution + links] [photo]).
 * One row; every leaf column is one cell (card): leading picture(s), then heading/text/links.
 * Icons sitting inside an otherwise empty heading (h2 > img) are lifted out as the leading image.
 * The orange separator inside the quote panel marks the 'red' option.
 */

function clean(t) {
  return (t || '').replace(/\s+/g, ' ').trim();
}

function img(document, src) {
  const out = document.createElement('img');
  out.src = src.getAttribute('src');
  out.alt = src.getAttribute('alt') || '';
  return out;
}

function cellFromColumn(document, col) {
  const media = [];
  const body = [];
  const blocks = col.querySelectorAll('h1, h2, h3, h4, h5, h6, p, ul, ol, blockquote, .vc_single_image-wrapper, .wpb_single_image');
  const seen = [];
  blocks.forEach((n) => {
    if (seen.some((x) => x.contains(n))) return;
    seen.push(n);
    const text = clean(n.textContent);
    const imgs = [...n.querySelectorAll('img')].filter((i) => i.getAttribute('src'));
    if (!text && imgs.length) {
      // image-only element: leading media when nothing textual came before, else inline
      imgs.forEach((i) => (body.length ? body : media).push(img(document, i)));
      return;
    }
    if (!text) return;
    body.push(n);
  });
  if (!media.length && !body.length) {
    col.querySelectorAll('img[src]').forEach((i) => media.push(img(document, i)));
  }
  return [...media, ...body];
}

export default function parse(element, { document }) {
  const cols = [...element.querySelectorAll('.wpb_column')]
    .filter((c) => !c.querySelector('.wpb_column'))
    .filter((c) => clean(c.textContent) || c.querySelector('img[src]'));

  const row = cols.map((c) => cellFromColumn(document, c)).filter((c) => c.length);
  if (!row.length) return;

  const isRed = !!element.querySelector('.separator[style*="e75301" i]');
  const name = isRed ? 'columns-callout (red)' : 'columns-callout';
  const block = WebImporter.Blocks.createBlock(document, { name, cells: [row] });
  element.replaceWith(block);
}
