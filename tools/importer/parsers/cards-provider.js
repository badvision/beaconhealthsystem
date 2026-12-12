/* eslint-disable */
/* global WebImporter */

/**
 * cards-provider parser.
 * Source: Yext provider slider (#yext-provider-cards > div.providers-slider, or its inner
 * .slick-list) rendered client-side. Rendered cards become static fallback rows; slick
 * clones (.slick-cloned), arrows, dots and the hidden SEO keyword lists are ignored.
 * Row (per blocks/cards-provider README):
 *   [photo] | [h3 name link, specialty, **practice**, "4.8 (674)", status, address,
 *             "Get Directions | Insurance"] | [Request Appointment link (optional)]
 * A matched .providers-title strip (heading + "See all providers") holds no cards and is
 * left as default content.
 */

function clean(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

function para(document, ...nodes) {
  const p = document.createElement('p');
  nodes.forEach((n, i) => {
    if (i > 0 && typeof nodes[i - 1] !== 'string' && typeof n !== 'string') p.append(' ');
    p.append(n);
  });
  return p;
}

function link(document, href, text) {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = clean(text);
  return a;
}

function cardRow(document, card) {
  // photo
  const srcImg = card.querySelector('.provider-photo img');
  let photo = '';
  if (srcImg && srcImg.getAttribute('src')) {
    const img = document.createElement('img');
    img.src = srcImg.getAttribute('src');
    img.alt = srcImg.getAttribute('alt') || '';
    photo = img;
  }

  const body = [];
  const nameEl = card.querySelector('.provider-name');
  if (nameEl) {
    const h = document.createElement('h3');
    const a = nameEl.querySelector('a[href]');
    if (a) h.append(link(document, a.getAttribute('href'), a.textContent));
    else h.textContent = clean(nameEl.textContent);
    body.push(h);
  }

  const services = [...card.querySelectorAll('.provider-service')].map((s) => clean(s.textContent)).filter(Boolean);
  if (services.length) body.push(para(document, services.join(', ')));

  const practice = card.querySelector('.provider-location-practice');
  if (practice && clean(practice.textContent)) {
    const strong = document.createElement('strong');
    strong.textContent = clean(practice.textContent);
    body.push(para(document, strong));
  }

  const ratingNum = card.querySelector('.ratings-number');
  const ratingCount = card.querySelector('.ratings-count');
  if (ratingNum && clean(ratingNum.textContent)) {
    const count = clean(ratingCount ? ratingCount.textContent : '').replace(/[()]/g, '');
    body.push(para(document, count ? `${clean(ratingNum.textContent)} (${count})` : clean(ratingNum.textContent)));
  }

  card.querySelectorAll('.provider-accepting-new-patients, .provider-video-visit, .provider-telehealth').forEach((s) => {
    const t = clean(s.textContent);
    if (t) body.push(para(document, t));
  });

  const address = card.querySelector('.location-address');
  if (address && clean(address.textContent)) {
    // keep the line break between street and city when present
    const a = address.querySelector('a') || address;
    const p = document.createElement('p');
    [...a.childNodes].forEach((n) => {
      if (n.nodeType === 3) p.append(clean(n.textContent) ? `${n.textContent.replace(/\s+/g, ' ')}` : '');
      else if (n.tagName === 'BR') p.append(document.createElement('br'));
      else p.append(clean(n.textContent));
    });
    if (p.lastChild && p.lastChild.tagName === 'BR') p.lastChild.remove();
    body.push(p);
  }

  const links = [];
  const dir = card.querySelector('.location-get-directions a[href]');
  if (dir) links.push(link(document, dir.getAttribute('href'), dir.textContent || 'Get Directions'));
  const ins = card.querySelector('.insurances a[href]');
  if (ins) links.push(link(document, ins.getAttribute('href'), ins.textContent || 'Insurance'));
  if (links.length) {
    const p = document.createElement('p');
    links.forEach((l, i) => {
      if (i > 0) p.append(' | ');
      p.append(l);
    });
    body.push(p);
  }

  const ctaSrc = card.querySelector('.provider-cta a[href]');
  const cta = ctaSrc ? link(document, ctaSrc.getAttribute('href'), ctaSrc.textContent) : '';

  return [photo, body, cta];
}

export default function parse(element, { document }) {
  // Row/cell structure is the same for every source shape: one card per row, first cell the
  // provider photo (image), second cell the text (heading, description, links), optional third
  // cell the call-to-action, as blocks/cards-provider README documents (Cards convention + CTA).
  //
  // Instances differ in their repeating unit and child count, handled by fallback:
  //  - slider instance (div.providers-slider / .slick-list, many children): the repeating unit is
  //    every descendant div.yext-provider-card (slick clones div.slick-cloned skipped);
  //  - unslidered widget: each div.yext-provider-card (one direct child, div.card-body) is its
  //    own catalog instance. The first card of its container builds one block from all sibling
  //    cards and removes the others (their parse call then finds a detached element and stops).
  // Optional parts (rating, practice, address, CTA) stay conditional inside cardRow().
  let cards;
  if (element.classList.contains('yext-provider-card')) {
    if (!element.isConnected || !element.parentElement) return;
    cards = [...element.parentElement.children]
      .filter((c) => c.classList.contains('yext-provider-card'));
    if (cards[0] !== element) return;
    cards.slice(1).forEach((c) => c.remove());
  } else {
    cards = [...element.querySelectorAll('.yext-provider-card')];
  }
  cards = cards.filter((c) => !c.classList.contains('slick-cloned') && !c.closest('.slick-cloned'));
  if (!cards.length) {
    // header strip / empty slider: nothing to convert
    return;
  }

  const cells = cards.map((card) => cardRow(document, card));
  // right-column provider list of the two-column page template: stacked compact tiles
  const name = element.closest('#yext-provider-cards-page-template, .right-column') ? 'cards-provider (compact)' : 'cards-provider';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
