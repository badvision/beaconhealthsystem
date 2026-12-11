/* eslint-disable */
/* global WebImporter */

/**
 * hero-banner parser.
 * Source: WPBakery full-width rows (div.vc_row, often with an inline background-image) holding
 * a heading, intro text, buttons and sometimes an image.
 * Rows (blocks/hero-banner README):
 *   1. background image: the row's (or a descendant's) inline CSS background-image, else the
 *      first content image, else a looping .mp4 video link
 *   2. content: eyebrow / heading / text / buttons (and any further content images), in order
 */

const TEXT_SEL = 'h1, h2, h3, h4, h5, h6, p, ul, ol, blockquote';

function clean(t) {
  return (t || '').replace(/\s+/g, ' ').trim();
}

function bgUrl(el) {
  const style = el.getAttribute && el.getAttribute('style');
  if (!style) return '';
  const m = style.match(/background(?:-image)?\s*:[^;]*url\(\s*(?:&quot;|["'])?([^"')&]+)(?:&quot;|["'])?\s*\)/i);
  return m ? m[1] : '';
}

function makeImg(document, src, alt) {
  const img = document.createElement('img');
  img.src = src;
  img.alt = alt || '';
  return img;
}

export default function parse(element, { document }) {
  // 1. background
  let bgSrc = bgUrl(element);
  if (!bgSrc) {
    const withBg = [...element.querySelectorAll('[style*="background"]')].find((e) => bgUrl(e));
    if (withBg) bgSrc = bgUrl(withBg);
  }
  let background = bgSrc ? makeImg(document, bgSrc, '') : null;
  let bgImgEl = null;
  if (!background) {
    bgImgEl = element.querySelector('img[src]');
    if (bgImgEl) background = makeImg(document, bgImgEl.getAttribute('src'), bgImgEl.getAttribute('alt'));
  }
  if (!background) {
    const video = element.querySelector('video[src], video source[src]');
    if (video) {
      const a = document.createElement('a');
      a.href = video.getAttribute('src');
      a.textContent = a.href;
      background = a;
    }
  }

  // 2. content in document order
  const content = [];
  const walk = (node) => {
    [...node.children].forEach((el) => {
      if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'VIDEO'].includes(el.tagName)) return;
      if (el.matches('img')) {
        if (el !== bgImgEl && el.getAttribute('src')) content.push(makeImg(document, el.getAttribute('src'), el.getAttribute('alt')));
        return;
      }
      if (el.matches(TEXT_SEL)) {
        if (!clean(el.textContent)) {
          el.querySelectorAll('img[src]').forEach((i) => {
            if (i !== bgImgEl) content.push(makeImg(document, i.getAttribute('src'), i.getAttribute('alt')));
          });
          return;
        }
        content.push(el);
        return;
      }
      if (el.matches('a[href]') && clean(el.textContent)) {
        const p = document.createElement('p');
        const a = document.createElement('a');
        a.href = el.getAttribute('href');
        a.textContent = clean(el.textContent);
        p.append(a);
        content.push(p);
        return;
      }
      // loose inline eyebrow text next to the heading (e.g. <i>Our people…</i><h1>…</h1>)
      if (['I', 'EM', 'SPAN', 'B', 'STRONG', 'SMALL'].includes(el.tagName)
        && !el.querySelector(`${TEXT_SEL}, img, a, div`) && clean(el.textContent)) {
        const p = document.createElement('p');
        p.textContent = clean(el.textContent);
        content.push(p);
        return;
      }
      if (el.tagName === 'DIV' && !el.querySelector(`${TEXT_SEL}, img, a, div`) && clean(el.textContent)) {
        const p = document.createElement('p');
        p.textContent = clean(el.textContent);
        content.push(p);
        return;
      }
      // text-only div holding inline spans/bold (caption blocks)
      if (el.tagName === 'DIV' && !el.querySelector(`${TEXT_SEL}, img, div`) && clean(el.textContent)) {
        const p = document.createElement('p');
        [...el.childNodes].forEach((n) => p.append(n));
        content.push(p);
        return;
      }
      walk(el);
    });
  };
  walk(element);

  if (!background && !content.length) return;
  const cells = [];
  cells.push([background || '']);
  cells.push([content.length ? content : '']);
  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-banner', cells });
  element.replaceWith(block);
}
