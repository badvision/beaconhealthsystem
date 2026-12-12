/* eslint-disable */
/* global WebImporter */

/**
 * venue-details parser.
 * Source: The Events Calendar Pro venue meta box (div.tribe-events-pro-venue__meta).
 * Rows (one cell each, as decorated by blocks/venue-details):
 *   optional title heading (only when inside the meta element), optional description,
 *   address text (street line <br> city/region/zip/country line), Get Directions link,
 *   venue website link, phone (tel:) link, optional YouTube/Vimeo link.
 * The Google Maps iframe is dropped: its src carries an API key and the block does not
 * embed maps from links (a maps link renders as a second "directions" link).
 * SVG icons and visually hidden labels ("Address", "Phone", "Website") are dropped.
 */
export default function parse(element, { document }) {
  const clean = (s) => (s || '').replace(/\s+/g, ' ').replace(/\s+,/g, ',').trim();
  const cells = [];

  // optional title (only if it sits inside the meta element)
  const title = element.querySelector('.tribe-events-pro-venue__meta-title');
  if (title && clean(title.textContent)) {
    const tag = /^H[1-6]$/.test(title.tagName) ? title.tagName.toLowerCase() : 'h2';
    const h = document.createElement(tag === 'h1' ? 'h2' : tag);
    h.textContent = clean(title.textContent);
    cells.push([h]);
  }

  // optional description paragraphs (meta-description, or the meta-content column next to the
  // address, e.g. opening hours); emitted after the address and link rows, as on the source
  const descCells = [];
  const desc = element.querySelector('.tribe-events-pro-venue__meta-description, .tribe-events-pro-venue__meta-content');
  if (desc && clean(desc.textContent)) {
    const parts = [];
    const ps = [...desc.querySelectorAll('p')].filter((p) => clean(p.textContent));
    if (ps.length) {
      ps.forEach((p) => {
        const np = document.createElement('p');
        np.innerHTML = p.innerHTML;
        parts.push(np);
      });
    } else {
      const np = document.createElement('p');
      np.textContent = clean(desc.textContent);
      parts.push(np);
    }
    descCells.push([parts]);
  }

  // address: split the tribe-address span on <br> into lines
  const address = element.querySelector('.tribe-address');
  if (address) {
    const lines = [];
    let current = '';
    [...address.childNodes].forEach((n) => {
      if (n.nodeName === 'BR') {
        lines.push(current);
        current = '';
      } else {
        current += ` ${n.textContent}`;
      }
    });
    lines.push(current);
    const texts = lines.map(clean).filter(Boolean);
    if (texts.length) {
      const content = [];
      texts.forEach((t, i) => {
        if (i > 0) content.push(document.createElement('br'));
        content.push(document.createTextNode(t));
      });
      cells.push([content]);
    }
  }

  const linkRow = (href, text) => {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = text;
    cells.push([a]);
  };

  // Get Directions (maps.google.com)
  const directions = element.querySelector('.tribe-events-pro-venue__meta-address-directions-link, a[href*="maps.google."]');
  if (directions && directions.getAttribute('href')) {
    linkRow(directions.getAttribute('href'), clean(directions.textContent) || 'Get Directions');
  }

  // venue website
  const website = element.querySelector('.tribe-events-pro-venue__meta-website a[href]');
  if (website) {
    linkRow(website.getAttribute('href'), clean(website.textContent) || website.getAttribute('href'));
  }

  // phone: may already be a tel: link, otherwise plain text
  const phone = element.querySelector('.tribe-events-pro-venue__meta-phone');
  if (phone) {
    const tel = phone.querySelector('a[href^="tel:"]');
    const numEl = phone.querySelector('.tribe-events-pro-venue__meta-phone-number') || tel;
    const text = clean(numEl ? numEl.textContent : '');
    const digits = text.replace(/[^\d+]/g, '');
    if (tel) linkRow(tel.getAttribute('href'), text || tel.getAttribute('href').replace(/^tel:/, ''));
    else if (digits) linkRow(`tel:${digits}`, text);
  }

  cells.push(...descCells);

  // optional YouTube/Vimeo embeds -> plain link (block embeds lazily)
  element.querySelectorAll('iframe[src]').forEach((f) => {
    const src = f.getAttribute('src');
    let m = src.match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]+)/);
    if (m) {
      linkRow(`https://www.youtube.com/watch?v=${m[1]}`, f.getAttribute('title') || 'Venue video');
      return;
    }
    m = src.match(/player\.vimeo\.com\/video\/(\d+)/);
    if (m) linkRow(`https://vimeo.com/${m[1]}`, f.getAttribute('title') || 'Venue video');
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'venue-details', cells });
  element.replaceWith(block);
}
