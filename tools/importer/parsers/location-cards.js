/* eslint-disable */
/* global WebImporter */

/**
 * location-cards parser.
 * Source: Yext location slider (#yext-location-cards > div.scroller, slick) rendered client-side.
 * Output (blocks/location-cards README):
 *   - Yext config rows (API Key, Experience Key, Vertical Key) left empty for authors
 *   - one static fallback row per rendered card (slick clones skipped):
 *     [image] | [h3 name link, h4 street, hours line, phone link, address, Learn More link]
 * Hidden SEO keyword lists and the expanded weekly hours table are not copied.
 * Matched elements without location cards (catalog mis-match) stay default content; embedded
 * video iframes in them are turned into links so the video URL survives the import.
 */

function clean(t) {
  return (t || '').replace(/\s+/g, ' ').trim();
}

function link(document, href, text) {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = clean(text) || href;
  return a;
}

function para(document, child) {
  const p = document.createElement('p');
  p.append(child);
  return p;
}

function cardRow(document, card) {
  const srcImg = card.querySelector('.card-image img[src], img[src]');
  let image = '';
  if (srcImg) {
    image = document.createElement('img');
    image.src = srcImg.getAttribute('src');
    image.alt = srcImg.getAttribute('alt') || '';
  }

  const body = [];
  // the name: a text .location-title (right-column cards also wrap the image in an empty
  // a.location-title, which must not win)
  const title = [...card.querySelectorAll('.card-body .location-title, .location-title')]
    .find((t) => clean(t.textContent));
  if (title) {
    const h = document.createElement('h3');
    const a = title.matches('a[href]') ? title : title.querySelector('a[href]');
    if (a && a.getAttribute('href') !== '#') h.append(link(document, a.getAttribute('href'), a.textContent));
    else h.textContent = clean(title.textContent);
    body.push(h);
  }
  const street = card.querySelector('.location-subtitle-address');
  if (street && clean(street.textContent)) {
    const h = document.createElement('h4');
    h.textContent = clean(street.textContent);
    body.push(h);
  }
  const hours = card.querySelector('.location-hours');
  if (hours && clean(hours.textContent)) {
    const p = document.createElement('p');
    p.textContent = clean(hours.textContent);
    body.push(p);
  }
  const phone = card.querySelector('.location-phone a[href]');
  if (phone) body.push(para(document, link(document, phone.getAttribute('href'), phone.textContent)));
  const address = card.querySelector('.location-address');
  if (address && clean(address.textContent)) {
    const src = address.querySelector('a') || address;
    const p = document.createElement('p');
    [...src.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        if (clean(n.textContent)) p.append(n.textContent.replace(/\s+/g, ' '));
      } else if (n.tagName === 'BR') {
        p.append(document.createElement('br'));
      } else if (n.tagName !== 'I') {
        p.append(clean(n.textContent));
      }
    });
    body.push(p);
  }
  const cta = card.querySelector('.location-directions a[href]');
  if (cta && cta.getAttribute('href') !== '#') body.push(para(document, link(document, cta.getAttribute('href'), cta.textContent || 'Learn More')));

  return [image, body];
}

/** Yext Pages address block -> "line1,<br>City, ST 12345" paragraph. */
function yextAddress(document, scope) {
  const line1 = scope.querySelector('.Address-line1');
  const city = scope.querySelector('.Address-city');
  const region = scope.querySelector('.Address-region');
  const zip = scope.querySelector('.Address-postalCode');
  if (!line1 && !city) return null;
  const p = document.createElement('p');
  if (line1) {
    p.append(`${clean(line1.textContent)},`);
    p.append(document.createElement('br'));
  }
  const tail = [region, zip].map((e) => clean(e && e.textContent)).filter(Boolean).join(' ');
  p.append([clean(city && city.textContent), tail].filter(Boolean).join(', '));
  return p;
}

/** Yext Pages nearby teaser (li.Nearby-loc > article.Teaser). */
function teaserRow(document, card) {
  const body = [];
  const titleLink = card.querySelector('.Teaser-title a[href]');
  const brand = card.querySelector('.LocationName-brand');
  const geo = card.querySelector('.LocationName-geo');
  const h = document.createElement('h3');
  const name = clean((brand || titleLink || card.querySelector('.Teaser-title') || {}).textContent);
  if (titleLink) h.append(link(document, titleLink.getAttribute('href'), name));
  else h.textContent = name;
  if (name) body.push(h);
  if (geo && clean(geo.textContent)) {
    const h4 = document.createElement('h4');
    h4.textContent = clean(geo.textContent);
    body.push(h4);
  }
  const open = card.querySelector('.Teaser-open');
  if (open && clean(open.textContent)) {
    const p = document.createElement('p');
    p.textContent = clean(open.textContent).replace(/\s+-\s+/, ' - ');
    body.push(p);
  }
  const tel = card.querySelector('.Teaser-phone a[href^="tel:"]');
  const shown = card.querySelector('.Teaser-phone .Phone-number');
  if (tel) body.push(para(document, link(document, tel.getAttribute('href'), clean((shown || tel).textContent))));
  const address = yextAddress(document, card);
  if (address) body.push(address);
  const cta = card.querySelector('.Teaser-directions[href], .Teaser-directionsWrapper a[href]');
  if (cta) body.push(para(document, link(document, cta.getAttribute('href'), cta.textContent || 'Get Directions')));
  return ['', body];
}

export default function parse(element, { document }) {
  // Yext Pages location page 'Nearby' list (ul.Nearby-locs > li.Nearby-loc > article.Teaser)
  const teasers = [...element.querySelectorAll('article.Teaser')];
  if (teasers.length && !element.querySelector('.card')) {
    const cells = [
      ['API Key', ''],
      ['Experience Key', ''],
      ['Vertical Key', ''],
      ...teasers.map((t) => teaserRow(document, t)),
    ];
    element.replaceWith(WebImporter.Blocks.createBlock(document, { name: 'location-cards', cells }));
    return;
  }
  // right-column widget (#yext-location-cards > div.rc-yext-locations, no slider): the catalog
  // lists each div.card as an instance -> the first one turns the whole list into one block
  if (element.classList.contains('card')) {
    if (!element.isConnected || !element.parentElement) return;
    const list = element.closest('.rc-yext-locations, #yext-location-cards > div');
    if (list && list !== element) {
      parse(list, { document });
      return;
    }
  }
  const cards = [...element.querySelectorAll('.card')]
    .filter((c) => !c.classList.contains('slick-cloned') && !c.closest('.slick-cloned'))
    .filter((c) => c.querySelector('.location-title, .card-body'));

  if (!cards.length) {
    element.querySelectorAll('iframe[src]').forEach((f) => {
      let src = f.getAttribute('src');
      if (src.startsWith('//')) src = `https:${src}`;
      f.replaceWith(para(document, link(document, src, src)));
    });
    return;
  }

  const cells = [
    ['API Key', ''],
    ['Experience Key', ''],
    ['Vertical Key', ''],
    ...cards.map((c) => cardRow(document, c)),
  ];
  const block = WebImporter.Blocks.createBlock(document, { name: 'location-cards', cells });
  element.replaceWith(block);
}
