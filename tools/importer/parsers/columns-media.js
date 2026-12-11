/* eslint-disable */
/* global WebImporter */

/**
 * columns-media parser.
 * Source: WPBakery rows (div.vc_row) with text and image/video side by side, possibly nested
 * (outer col-sm-12 wrapping an inner row). One row; each leaf column (.wpb_column without
 * nested columns) becomes one cell, in source order. Media cells hold the picture(s) or a
 * lone video link (Vimeo/YouTube iframe src) as the block expects.
 * Options derived from the DOM: .hero-box-outline text panel -> sidebar-light;
 * section-beacon-relief row -> light.
 */

const BLOCK_SEL = 'h1, h2, h3, h4, h5, h6, p, ul, ol, blockquote, table';

function clean(t) {
  return (t || '').replace(/\s+/g, ' ').trim();
}

function videoLink(document, el) {
  let src = el.getAttribute('src') || el.getAttribute('data-src') || '';
  if (!src) {
    const s = el.querySelector('source[src]');
    src = s ? s.getAttribute('src') : '';
  }
  if (!src) return null;
  if (src.startsWith('//')) src = `https:${src}`;
  // drop player tracking params but keep the video id/hash
  try {
    const u = new URL(src);
    ['dnt', 'app_id', 'origin', 'enablejsapi', 'widgetid'].forEach((k) => u.searchParams.delete(k));
    src = u.href;
  } catch (e) { /* keep raw */ }
  const p = document.createElement('p');
  const a = document.createElement('a');
  a.href = src;
  a.textContent = src;
  p.append(a);
  return p;
}

function image(document, i) {
  const img = document.createElement('img');
  img.src = i.getAttribute('src');
  img.alt = i.getAttribute('alt') || '';
  return img;
}

/** Content of one leaf column in document order. */
function columnContent(document, col) {
  const out = [];
  const taken = [];
  const walk = (node) => {
    [...node.children].forEach((el) => {
      if (['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(el.tagName)) return;
      if (el.matches('iframe, video')) {
        const v = videoLink(document, el);
        if (v) out.push(v);
        return;
      }
      if (el.matches('img')) {
        if (el.getAttribute('src')) out.push(image(document, el));
        return;
      }
      if (el.matches(BLOCK_SEL)) {
        if (!clean(el.textContent)) {
          el.querySelectorAll('img[src]').forEach((i) => out.push(image(document, i)));
          return;
        }
        out.push(el);
        taken.push(el);
        return;
      }
      if (el.matches('a[href]')) {
        // standalone button links (e.g. a.orangeInputBtn inside raw HTML tiles)
        if (clean(el.textContent)) {
          const p = document.createElement('p');
          const a = document.createElement('a');
          a.href = el.getAttribute('href');
          a.textContent = clean(el.textContent);
          p.append(a);
          out.push(p);
        } else {
          walk(el);
        }
        return;
      }
      // text-only div without block children -> paragraph
      if (el.tagName === 'DIV' && !el.querySelector(`${BLOCK_SEL}, img, iframe, video, a, div`) && clean(el.textContent)) {
        const p = document.createElement('p');
        p.textContent = clean(el.textContent);
        out.push(p);
        return;
      }
      walk(el);
    });
  };
  walk(col);
  return out;
}

export default function parse(element, { document }) {
  const cols = [...element.querySelectorAll('.wpb_column')]
    .filter((c) => !c.querySelector('.wpb_column'));

  let row = cols.map((c) => columnContent(document, c)).filter((c) => c.length);
  if (!row.length) {
    const all = columnContent(document, element);
    if (!all.length) return;
    row = [all];
  }

  let name = 'columns-media';
  if (element.querySelector('.hero-box-outline')) name = 'columns-media (sidebar-light)';
  else if (element.matches('.section-beacon-relief') || element.closest('.section-beacon-relief')) name = 'columns-media (light)';

  const block = WebImporter.Blocks.createBlock(document, { name, cells: [row] });
  element.replaceWith(block);
}
