/* eslint-disable */
/* global WebImporter */

/**
 * columns-feature parser.
 * Source: WPBakery rows (div.vc_row.section-beacon) wrapping an inner row of columns.
 * Block table: one row of N cells; cell N = column N. Each leaf column (.wpb_column
 * without nested columns) with content becomes one cell, in source order.
 * alt-3 (people grid): columns hold an h2 then div.executive-leaders > div.leader >
 * (div.img > img) + (div.info > div.full-name + div.title). Each leader becomes
 * img + <p>name</p> + <p>title</p>, which the block chunks into one person per picture.
 * Without .executive-leaders the plain 'columns-feature' block is emitted with the
 * column's headings/paragraphs/lists/images/links in order (red/alt-4/callout-right
 * options are not distinguishable from the source DOM).
 */

const BLOCK_SEL = 'h1, h2, h3, h4, h5, h6, p, ul, ol, blockquote, table';

function clean(t) {
  return (t || '').replace(/\s+/g, ' ').trim();
}

function imgSrc(i) {
  return i.getAttribute('src') || i.getAttribute('data-src') || i.getAttribute('data-lazy-src') || '';
}

function image(document, i) {
  const src = imgSrc(i);
  if (!src) return null;
  const img = document.createElement('img');
  img.src = src;
  img.alt = i.getAttribute('alt') || '';
  return img;
}

function para(document, text) {
  const p = document.createElement('p');
  p.textContent = text;
  return p;
}

function linkPara(document, a) {
  const p = document.createElement('p');
  const link = document.createElement('a');
  link.href = a.getAttribute('href');
  link.textContent = clean(a.textContent);
  p.append(link);
  return p;
}

/** One leader -> [img, name p, title p] (each part optional). */
function leaderContent(document, leader) {
  const out = [];
  const i = leader.querySelector('img');
  const img = i ? image(document, i) : null;
  if (img) out.push(img);
  const nameEl = leader.querySelector('.full-name, .name');
  const titleEl = leader.querySelector('.title');
  if (!nameEl && !titleEl) {
    // unknown info markup: keep each text line as its own paragraph
    const info = leader.querySelector('.info') || leader;
    [...info.querySelectorAll('div, p, span')]
      .filter((d) => !d.querySelector('div, p, span') && clean(d.textContent))
      .forEach((d) => out.push(para(document, clean(d.textContent))));
    return out;
  }
  const name = nameEl ? clean(nameEl.textContent) : '';
  const title = titleEl ? clean(titleEl.textContent) : '';
  if (name) {
    const a = nameEl.querySelector('a[href]');
    out.push(a ? linkPara(document, a) : para(document, name));
  }
  if (title) out.push(para(document, title));
  return out;
}

/** Content of one container in document order. */
function content(document, root) {
  const out = [];
  const walk = (node) => {
    [...node.children].forEach((el) => {
      if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'IFRAME', 'VIDEO'].includes(el.tagName)) return;
      if (el.matches('.leader')) {
        out.push(...leaderContent(document, el));
        return;
      }
      if (el.matches('img')) {
        const img = image(document, el);
        if (img) out.push(img);
        return;
      }
      if (el.matches('picture')) {
        const i = el.querySelector('img');
        const img = i ? image(document, i) : null;
        if (img) out.push(img);
        return;
      }
      if (el.matches('hr')) return;
      if (el.matches(BLOCK_SEL)) {
        if (!clean(el.textContent)) {
          el.querySelectorAll('img').forEach((i) => {
            const img = image(document, i);
            if (img) out.push(img);
          });
          return;
        }
        out.push(el);
        return;
      }
      if (el.matches('a[href]')) {
        if (clean(el.textContent)) out.push(linkPara(document, el));
        else walk(el);
        return;
      }
      // text-only div without block children -> paragraph
      if (el.tagName === 'DIV' && !el.querySelector(`${BLOCK_SEL}, img, picture, a, div`) && clean(el.textContent)) {
        out.push(para(document, clean(el.textContent)));
        return;
      }
      walk(el);
    });
  };
  walk(root);
  return out;
}

export default function parse(element, { document }) {
  const team = !!element.querySelector('.executive-leaders, .leader');

  const cols = [...element.querySelectorAll('.wpb_column')]
    .filter((c) => !c.querySelector('.wpb_column'));

  let row = cols.map((c) => content(document, c)).filter((c) => c.length);

  // leaders outside any leaf column, or no usable columns -> single cell of everything
  const outside = cols.length
    && [...element.querySelectorAll('.leader')].some((l) => !cols.some((c) => c.contains(l)));
  if (!row.length || outside) {
    const all = content(document, element);
    if (!all.length) return;
    row = [all];
  }

  const name = team ? 'columns-feature (alt-3)' : 'columns-feature';
  const block = WebImporter.Blocks.createBlock(document, { name, cells: [row] });
  element.replaceWith(block);
}
