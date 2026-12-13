/* eslint-disable */
/* global WebImporter */

/**
 * cta-callout parser.
 * Source: a full-width WPBakery row (div.vc_row.service-detail-row) holding a text column
 * (heading + paragraphs + orangeInputBtn links) and optionally a raw-HTML column of button
 * tiles (div.up-tile > div.ind-tile > a.orangeInputBtn). Instances disagree on the repeating
 * unit (p in the text column vs div.ind-tile in the raw tiles), so the parser walks the row in
 * document order and handles both.
 * Output: one row, one cell with heading/text paragraphs in order, then each button as a
 * paragraph holding only its link (the block turns sole-link paragraphs into buttons and
 * tel: links into call buttons). Paragraphs that mix text lines and button links via <br>
 * are split so every button becomes its own sole-link paragraph.
 */

const BLOCK_SEL = 'h1, h2, h3, h4, h5, h6, p, ul, ol, blockquote, table';
const ICON_SEL = 'i.fa, i[class*="fa-"], script, style';

function clean(t) {
  return (t || '').replace(/[\s ]+/g, ' ').trim();
}

function buttonParagraph(document, a) {
  const p = document.createElement('p');
  const link = document.createElement('a');
  link.href = a.getAttribute('href');
  link.textContent = clean(a.textContent);
  p.append(link);
  return p;
}

/** Splits a paragraph on <br> into line groups; returns null when no split is needed. */
function splitParagraph(document, p) {
  const lines = [[]];
  [...p.childNodes].forEach((n) => {
    if (n.nodeType === 1 && n.tagName === 'BR') lines.push([]);
    else lines[lines.length - 1].push(n);
  });
  const nonEmpty = lines.filter((l) => l.some((n) => clean(n.textContent)));
  if (nonEmpty.length < 2) return null;
  const soleLink = (l) => {
    const els = l.filter((n) => n.nodeType === 1 || clean(n.textContent));
    return els.length === 1 && els[0].nodeType === 1 && els[0].matches('a[href]') ? els[0] : null;
  };
  if (!nonEmpty.some(soleLink)) return null;

  const out = [];
  let text = null;
  nonEmpty.forEach((l) => {
    const a = soleLink(l);
    if (a) {
      text = null;
      out.push(buttonParagraph(document, a));
      return;
    }
    if (!text) {
      text = document.createElement('p');
      out.push(text);
    } else {
      text.append(document.createElement('br'));
    }
    l.forEach((n) => text.append(n));
  });
  return out;
}

function handleBlock(document, el, out) {
  el.querySelectorAll(ICON_SEL).forEach((i) => i.remove());
  if (!clean(el.textContent) && !el.querySelector('img')) return;
  if (el.tagName === 'P') {
    const links = el.querySelectorAll('a[href]');
    if (links.length === 1 && clean(el.textContent) === clean(links[0].textContent)) {
      out.push(buttonParagraph(document, links[0]));
      return;
    }
    const split = splitParagraph(document, el);
    if (split) {
      out.push(...split);
      return;
    }
  }
  out.push(el);
}

function collect(document, root) {
  const out = [];
  const walk = (node) => {
    [...node.children].forEach((el) => {
      if (['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(el.tagName)) return;
      if (el.matches(BLOCK_SEL)) {
        handleBlock(document, el, out);
        return;
      }
      if (el.matches('div.ind-tile, div.up-tile > div')) {
        // raw-HTML button tile: each link becomes a button paragraph, any loose text a paragraph
        el.querySelectorAll(ICON_SEL).forEach((i) => i.remove());
        const links = [...el.querySelectorAll('a[href]')].filter((a) => clean(a.textContent));
        if (links.length) links.forEach((a) => out.push(buttonParagraph(document, a)));
        else if (el.querySelector(BLOCK_SEL)) walk(el);
        else if (clean(el.textContent)) {
          const p = document.createElement('p');
          p.textContent = clean(el.textContent);
          out.push(p);
        }
        return;
      }
      if (el.matches('a[href]')) {
        el.querySelectorAll(ICON_SEL).forEach((i) => i.remove());
        if (clean(el.textContent)) out.push(buttonParagraph(document, el));
        return;
      }
      if (el.tagName === 'DIV' && !el.querySelector(`${BLOCK_SEL}, a, img, div`) && clean(el.textContent)) {
        const p = document.createElement('p');
        p.textContent = clean(el.textContent);
        out.push(p);
        return;
      }
      walk(el);
    });
  };
  walk(root);
  return out;
}

export default function parse(element, { document }) {
  const content = collect(document, element);
  if (!content.length) return;
  const block = WebImporter.Blocks.createBlock(document, { name: 'cta-callout', cells: [[content]] });
  element.replaceWith(block);
}
