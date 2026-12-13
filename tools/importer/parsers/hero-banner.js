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

/** background-image url of a page <style> rule for one of the selectors (raw-HTML heroes). */
function styleSheetBg(document, selectors) {
  for (const st of document.querySelectorAll('style')) {
    const css = st.textContent || '';
    for (const sel of selectors) {
      const esc = sel.replace(/[.#]/g, (c) => `\\${c}`);
      const re = new RegExp(`(?:^|[}\\s,])${esc}\\s*\\{([^}]*)\\}`, 'g');
      let m;
      while ((m = re.exec(css))) {
        const u = m[1].match(/background(?:-image)?\s*:[^;]*url\(\s*["']?([^"')]+)["']?\s*\)/i);
        if (u) return u[1];
      }
    }
  }
  return '';
}

export default function parse(el, { document }) {
  // raw-HTML 'about' hero (/about-us/, /administrative-fellowship-program/): the catalog claims the
  // empty image div (div#about-hdr.hero-img, picture set by a page <style> rule); the hero is the
  // whole div.hero-section (image + .about-hdr-toparea eyebrow h3 / h2)
  let element = el;
  let sheetBg = '';
  if (element.matches('#about-hdr, .hero-img') && element.closest('.hero-section')) {
    const img = element;
    element = element.closest('.hero-section');
    if (!bgUrl(img)) sheetBg = styleSheetBg(document, img.id ? [`#${img.id}`, '.hero-img'] : ['.hero-img']);
  }
  // 1. background
  let bgSrc = bgUrl(element) || sheetBg;
  if (!bgSrc) {
    const withBg = [...element.querySelectorAll('[style*="background"]')].find((e) => bgUrl(e));
    if (withBg) bgSrc = bgUrl(withBg);
  }
  let background = bgSrc ? makeImg(document, bgSrc, '') : null;
  let bgImgEl = null;
  // same asset as CSS background and as <img> (object-fit fallback, e.g. Yext Pages #storephoto:
  // .../p/<id>/1900x1069.jpg twice): keep the <img> once, with its alt text
  if (background) {
    const asset = (u) => (u || '').replace(/^(https?:)?\/\/[^/]+/, '').replace(/[?#].*$/, '').replace(/\/[^/]*$/, '');
    // only CDN assets addressed as /p/<id>/<size> (Yext); WordPress upload folders hold many images
    const file = (u) => (u || '').replace(/^(https?:)?\/\/[^/]+/, '').replace(/[?#].*$/, '');
    // exact same file as <img> (home hero: img.hero-mobile-image = desktop CSS background)
    const twin = [...element.querySelectorAll('img[src]')].find((i) => file(i.getAttribute('src')) === file(bgSrc))
      || (/\/p\/[^/]+$/.test(asset(bgSrc))
      && [...element.querySelectorAll('img[src]')].find((i) => asset(i.getAttribute('src')) === asset(bgSrc)));
    if (twin) {
      bgImgEl = twin;
      background = makeImg(document, twin.getAttribute('src'), twin.getAttribute('alt'));
    }
  }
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

  // the same asset can appear twice (CSS background converted to an <img> plus the <img>
  // object-fit fallback, e.g. Yext Pages #storephoto .../p/<id>/1900x1069.jpg + 1920x1080.jpg):
  // keep it once as the background, taking the alt text from the twin
  const asset = (u) => (u || '').replace(/^(https?:)?\/\/[^/]+/, '').replace(/[?#].*$/, '').replace(/\/[^/]*$/, '');
  const bgAsset = background && background.tagName === 'IMG' ? asset(background.getAttribute('src')) : '';
  const twins = bgAsset ? [...element.querySelectorAll('img[src]')]
    .filter((i) => i !== bgImgEl && /\/p\/[^/]+$/.test(bgAsset) && asset(i.getAttribute('src')) === bgAsset) : [];
  twins.forEach((t) => {
    if (!background.getAttribute('alt') && t.getAttribute('alt')) background.setAttribute('alt', t.getAttribute('alt'));
  });
  const isTwin = (el) => twins.includes(el);

  // 2. content in document order
  const content = [];
  const walk = (node) => {
    [...node.children].forEach((el) => {
      if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'VIDEO'].includes(el.tagName)) return;
      if (el.matches('img')) {
        if (el !== bgImgEl && !isTwin(el) && el.getAttribute('src')) content.push(makeImg(document, el.getAttribute('src'), el.getAttribute('alt')));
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
        // keep authored line breaks (homepage eyebrow 'Care for every age, <br>every stage')
        if (el.querySelector('br')) [...el.childNodes].forEach((n) => p.append(n));
        else p.textContent = clean(el.textContent);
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
  if (content.length) cells.push([content]);
  // landing-page "Inspire" story headers (div.inspire-hdr: black 80px name over a light photo,
  // blue "Play Full Video" button) -> light option (no panel, dark text)
  const light = element.matches('.inspire-hdr') || !!element.querySelector('.inspire-hdr') || !!element.closest('.inspire-hdr');
  const block = WebImporter.Blocks.createBlock(document, { name: light ? 'hero-banner (light)' : 'hero-banner', cells });
  element.replaceWith(block);
}
