/* eslint-disable */
/* global WebImporter */

/**
 * cards-teaser parser (one parser for every catalog instance shape).
 * Row per card (blocks/cards-teaser README): [image (optional)] | [heading (linked), text/list, CTA].
 * Source shapes (first match wins):
 *  - "Related Information": div.be-related-link-container > a.be-related-link (h4.headline + div.desc;
 *    the whole card is a link, rebuilt on the heading)
 *  - Mayo library slider: .mayo-card (title link + abstract), slick clones skipped
 *  - Condition tiles: .condition-ind-tile (h3 + p)
 *  - Video story cards: div.blog-three-up > div.blog-card (image | name, subtitle, quote, button)
 *  - Qode latest posts boxes: ul > li (boxes_image + latest_post_title + excerpt)
 *  - Generic slick slides
 *  - WPBakery rows: each leaf column becomes a card; a media column + text column pair
 *    becomes one card (media | text)
 */

const MEDIA_SEL = 'img, iframe, video';

function clean(t) {
  return (t || '').replace(/\s+/g, ' ').trim();
}

function notCloned(el) {
  return !el.closest('.slick-cloned, .cloned');
}

function usableHref(a) {
  const href = a && a.getAttribute('href');
  return href && href !== '#' && !href.startsWith('javascript:') ? href : '';
}

function makeHeading(document, tag, text, href) {
  const h = document.createElement(tag);
  if (href) {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = clean(text);
    h.append(a);
  } else {
    h.textContent = clean(text);
  }
  return h;
}

function makePara(document, text) {
  const p = document.createElement('p');
  p.textContent = clean(text);
  return p;
}

function imageOf(document, unit) {
  const img = unit.querySelector('img');
  if (!img || !img.getAttribute('src')) return '';
  const out = document.createElement('img');
  out.src = img.getAttribute('src');
  out.alt = img.getAttribute('alt') || '';
  return out;
}

/** Media (image or embedded video as link) from a column. */
function mediaOf(document, col) {
  const iframe = col.querySelector('iframe[src], video[src], video source[src]');
  if (iframe) {
    let src = iframe.getAttribute('src');
    if (src.startsWith('//')) src = `https:${src}`;
    const a = document.createElement('a');
    a.href = src;
    a.textContent = src;
    return a;
  }
  return imageOf(document, col);
}

/** Text content elements of a column (headings, paragraphs, lists, buttons). */
function textOf(col) {
  const nodes = [];
  col.querySelectorAll('h1, h2, h3, h4, h5, h6, p, ul, ol, blockquote').forEach((n) => {
    if (nodes.some((x) => x.contains(n))) return;
    if (n.closest('.slick-cloned')) return;
    if (!clean(n.textContent) && !n.querySelector('img')) return;
    if (n.tagName === 'P' && n.querySelector('img') && !clean(n.textContent)) return;
    nodes.push(n);
  });
  return nodes;
}

function relatedLinkRows(document, element) {
  return [...element.querySelectorAll('a.be-related-link')].map((a) => {
    const title = a.querySelector('.headline, h1, h2, h3, h4, h5, h6');
    const desc = a.querySelector('.desc, p');
    const body = [makeHeading(document, 'h4', title ? title.textContent : a.textContent, usableHref(a))];
    if (desc && clean(desc.textContent)) body.push(makePara(document, desc.textContent));
    return [imageOf(document, a), body];
  });
}

function mayoRows(document, element) {
  return [...element.querySelectorAll('.mayo-card')].filter(notCloned).map((card) => {
    const t = card.querySelector('.mayo-title') || card.querySelector('.mayo-heading');
    const a = card.querySelector('.mayo-title a[href]') || card.querySelector('.mayo-heading a[href]');
    const body = [makeHeading(document, 'h3', t ? t.textContent : '', usableHref(a))];
    const abs = card.querySelector('.mayo-abstract');
    if (abs && clean(abs.textContent)) body.push(makePara(document, abs.textContent));
    return [imageOf(document, card), body];
  });
}

/**
 * Beacon Connected Care telehealth option cards (raw HTML .telehealth-option): the card image is
 * a CSS background on div.image, read from the live page (the importer runs in the browser);
 * the 'learn more' toggle is dropped (its text is kept), 'Get Started' becomes the card button.
 */
function telehealthRows(document, element) {
  const live = (typeof window !== 'undefined' && window.document) || null;
  return [...element.querySelectorAll('.telehealth-option')].filter(notCloned).map((opt, i) => {
    let media = '';
    try {
      const liveOpt = live ? live.querySelectorAll('.telehealth-option')[i] : null;
      const holder = liveOpt && liveOpt.querySelector('.image');
      const bg = holder ? window.getComputedStyle(holder).backgroundImage : '';
      const m = bg && bg.match(/url\(["']?([^"')]+)["']?\)/);
      if (m) {
        media = document.createElement('img');
        media.src = m[1];
        media.alt = '';
      }
    } catch (e) { /* no live styles: card without image */ }
    const body = [];
    const h = opt.querySelector('h1, h2, h3, h4, h5, h6');
    if (h) body.push(makeHeading(document, h.tagName.toLowerCase(), h.textContent, usableHref(h.querySelector('a[href]'))));
    opt.querySelectorAll('.card-content > ul, .card-content > ol, .card-content > p').forEach((n) => {
      if (clean(n.textContent)) body.push(n);
    });
    const cta = opt.querySelector('.cta-get-started-container a[href]');
    if (cta) {
      const p = document.createElement('p');
      const strong = document.createElement('strong');
      const a = document.createElement('a');
      a.href = cta.getAttribute('href');
      a.textContent = clean(cta.textContent);
      strong.append(a);
      p.append(strong);
      body.push(p);
    }
    return [media, body];
  });
}

/**
 * Video story cards (raw-code div.blog-three-up > div.blog-card): image (inside the WP Video Popup
 * trigger link) + .blog-infobox h4 name / h5 subtitle / quote, optional "Watch ..." button. One card
 * each; the name links to the video (the popup trigger href, else the button href).
 */
function blogCardRows(document, element) {
  return [...element.querySelectorAll('.blog-card')].filter(notCloned).map((card) => {
    const btn = card.querySelector('a.button[href]');
    const trigger = card.querySelector('a.wp-video-popup[href]') || [...card.querySelectorAll('a[href]')].find((a) => a !== btn);
    const href = (usableHref(trigger) || usableHref(btn) || '').trim();
    const body = [];
    const heads = [...card.querySelectorAll('h1, h2, h3, h4, h5, h6')];
    heads.forEach((h, i) => body.push(makeHeading(document, h.tagName.toLowerCase(), h.textContent, i === 0 ? href : '')));
    card.querySelectorAll('p').forEach((p) => {
      if (btn && p.contains(btn)) return; // button paragraph (beacon-buttons) -> CTA below
      if (clean(p.textContent)) body.push(makePara(document, p.textContent));
    });
    if (btn && clean(btn.textContent)) {
      const p = document.createElement('p');
      const strong = document.createElement('strong');
      const a = document.createElement('a');
      a.href = (usableHref(btn) || href).trim();
      a.textContent = clean(btn.textContent);
      strong.append(a);
      p.append(strong);
      body.push(p);
    }
    return [imageOf(document, card), body];
  });
}

function tileRows(document, units) {
  return units.map((unit) => {
    const h = unit.querySelector('h1, h2, h3, h4, h5, h6, .latest_post_title, .story-title');
    const a = h && h.querySelector('a[href]');
    const body = [];
    if (h) body.push(makeHeading(document, /^H[1-6]$/.test(h.tagName) ? h.tagName.toLowerCase() : 'h3', h.textContent, usableHref(a)));
    unit.querySelectorAll('p, ul, ol, .excerpt, .desc').forEach((n) => {
      if (h && h.contains(n)) return;
      if (body.some((x) => x.contains && x.contains(n))) return;
      if (!clean(n.textContent)) return;
      body.push(n.tagName === 'UL' || n.tagName === 'OL' || n.tagName === 'P' ? n : makePara(document, n.textContent));
    });
    unit.querySelectorAll('a.button, a.qbutton').forEach((btn) => {
      if (!body.some((x) => x.contains && x.contains(btn))) body.push(btn);
    });
    return [imageOf(document, unit), body];
  });
}

function columnRows(document, element) {
  const cols = [...element.querySelectorAll('.wpb_column')]
    .filter((c) => !c.querySelector('.wpb_column'))
    .filter((c) => clean(c.textContent) || c.querySelector(MEDIA_SEL));
  if (!cols.length) return [];
  const isMediaOnly = (c) => !clean(c.textContent) && c.querySelector(MEDIA_SEL);
  // media + text pair -> one card
  if (cols.length === 2 && (isMediaOnly(cols[0]) !== isMediaOnly(cols[1]))) {
    const media = isMediaOnly(cols[0]) ? cols[0] : cols[1];
    const text = media === cols[0] ? cols[1] : cols[0];
    return [[mediaOf(document, media), textOf(text)]];
  }
  return cols.map((c) => {
    const media = c.querySelector(MEDIA_SEL) ? mediaOf(document, c) : '';
    return [media, textOf(c)];
  });
}

export default function parse(element, { document }) {
  let cells = [];
  let name = 'cards-teaser';

  if (element.querySelector('a.be-related-link')) {
    cells = relatedLinkRows(document, element);
  } else if (element.matches('ul.pills') || element.querySelector(':scope > ul.pills')) {
    // in-page anchor pills (ul.pills > li.pill > a) -> grey pill list, one link per row
    const list = element.matches('ul.pills') ? element : element.querySelector(':scope > ul.pills');
    cells = [...list.querySelectorAll(':scope > li')].map((li) => {
      const a = li.querySelector('a[href]');
      return a ? ['', [makePara(document, '')].map((p) => { p.append(a.cloneNode(true)); return p; })] : null;
    }).filter(Boolean);
    name = 'cards-teaser (grey)';
  } else if (element.querySelector(':scope > .service-card')) {
    // Yext associate/service cards (div.service-card > h3.yext-service-title > a + p): one card each;
    // the hidden .keywords tag lists are not content
    cells = [...element.querySelectorAll(':scope > .service-card')].map((card) => {
      const t = card.querySelector('.yext-service-title, h3, h4');
      const a = t && t.querySelector('a[href]');
      const body = [];
      if (t && clean(t.textContent)) body.push(makeHeading(document, 'h3', t.textContent, usableHref(a)));
      card.querySelectorAll(':scope > p').forEach((p) => { if (clean(p.textContent)) body.push(makePara(document, p.textContent)); });
      return ['', body];
    });
  } else if (element.querySelector('a.service-card-bf')) {
    // associate link cards (/bright-future-associates/: a.service-card-bf > .service-title +
    // .excerpt p): one card each, title linked to the card target + excerpt
    cells = [...element.querySelectorAll('a.service-card-bf')].map((card) => {
      const t = card.querySelector('.service-title, h1, h2, h3, h4, h5, h6');
      const body = [];
      const title = clean(t ? t.textContent : '');
      if (title) body.push(makeHeading(document, 'h3', title, usableHref(card)));
      const ex = card.querySelector('.excerpt') || card;
      const paras = [...ex.querySelectorAll('p')].filter((p) => clean(p.textContent));
      if (paras.length) paras.forEach((p) => body.push(makePara(document, p.textContent)));
      else if (card.querySelector('.excerpt') && clean(ex.textContent)) body.push(makePara(document, ex.textContent));
      return [imageOf(document, card), body];
    });
  } else if (element.querySelector(':scope > div.service-action-box')) {
    // homepage 'Be in control of your wellness' boxes (div.service-action-box: .img-section a > img |
    // .content-section a.heading > h4 + p): one 2-column card each, image | heading linked to the box target + text
    cells = [...element.querySelectorAll(':scope > div.service-action-box')].map((box) => {
      const t = box.querySelector('.content-section h1, .content-section h2, .content-section h3, .content-section h4, .content-section h5, .content-section h6');
      const a = box.querySelector('.content-section a.heading[href]') || (t && t.closest('a[href]')) || box.querySelector('a[href]');
      const body = [];
      if (t && clean(t.textContent)) body.push(makeHeading(document, t.tagName.toLowerCase(), t.textContent, usableHref(a)));
      box.querySelectorAll('.content-section p').forEach((p) => { if (clean(p.textContent)) body.push(makePara(document, p.textContent)); });
      return [imageOf(document, box.querySelector('.img-section') || box), body];
    });
  } else if (element.querySelector('.blog-three-up .blog-card, :scope.blog-three-up > .blog-card')) {
    cells = blogCardRows(document, element);
  } else if (element.querySelector('.telehealth-option')) {
    cells = telehealthRows(document, element);
    name = 'cards-teaser (image-red-light)';
  } else if (element.querySelector('.mayo-card')) {
    cells = mayoRows(document, element);
  } else if (element.querySelector('.condition-ind-tile')) {
    cells = tileRows(document, [...element.querySelectorAll('.condition-ind-tile')].filter(notCloned));
  } else if (element.querySelector('.latest_post, .latest_post_two_holder li')) {
    const items = [...element.querySelectorAll('li')].filter((li) => li.querySelector('.latest_post, .latest_post_two_inner'));
    cells = tileRows(document, items.filter(notCloned));
  } else if (element.querySelector('.slick-slide')) {
    cells = tileRows(document, [...element.querySelectorAll('.slick-slide')].filter(notCloned));
  } else if (element.querySelector('.wpb_column')) {
    cells = columnRows(document, element);
  }

  if (!cells.length) {
    // single generic card from the element content
    const media = element.querySelector(MEDIA_SEL) ? mediaOf(document, element) : '';
    const text = textOf(element);
    if (media || text.length) cells = [[media, text]];
  }

  cells = cells.filter((r) => r[0] || (Array.isArray(r[1]) ? r[1].length : r[1]));
  if (!cells.length) return;
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
