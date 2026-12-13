/* eslint-disable */
/* global WebImporter */

/**
 * organizer-details parser.
 * Source: The Events Calendar Pro organizer meta box (div.tribe-events-pro-organizer__meta),
 * inside the organizer view header. The organizer name is the view's h1, which is kept above
 * the blocks as default content, so it is NOT repeated here.
 * Rows (one cell each, as decorated by blocks/organizer-details), in source order:
 *   optional title heading (only when inside the meta element),
 *   phone (plain text -> tel: link), email (mailto: link), website link,
 *   optional description (after the contact rows).
 * Contact items are selected by their type class (phone/email/website), not by a structural
 * repeating unit: the digest's svg <path>/span "units" are icon chrome and differ per instance.
 * SVG icons and visually hidden labels ("Phone", "Email", "Website") are dropped.
 */
export default function parse(element, { document }) {
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
  const cells = [];

  const linkRow = (href, text) => {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = text;
    cells.push([a]);
  };

  // optional title (only if it sits inside the meta element)
  let hasTitle = false;
  const title = element.querySelector('.tribe-events-pro-organizer__meta-title');
  if (title && clean(title.textContent)) {
    const tag = /^H[1-6]$/.test(title.tagName) ? title.tagName.toLowerCase() : 'h2';
    const h = document.createElement(tag === 'h1' ? 'h2' : tag);
    h.textContent = clean(title.textContent);
    cells.push([h]);
    hasTitle = true;
  }

  // contact items in document order (any subset of phone, email, website)
  const items = element.querySelectorAll(
    '.tribe-events-pro-organizer__meta-phone, .tribe-events-pro-organizer__meta-email, .tribe-events-pro-organizer__meta-website',
  );
  items.forEach((item) => {
    if (item.classList.contains('tribe-events-pro-organizer__meta-phone')) {
      const tel = item.querySelector('a[href^="tel:"]');
      const numEl = item.querySelector('.tribe-events-pro-organizer__meta-phone-text') || tel;
      const text = clean(numEl ? numEl.textContent : '');
      const digits = text.replace(/[^\d+]/g, '');
      if (tel) linkRow(tel.getAttribute('href'), text || tel.getAttribute('href').replace(/^tel:/, ''));
      else if (digits) linkRow(`tel:${digits}`, text);
    } else if (item.classList.contains('tribe-events-pro-organizer__meta-email')) {
      const a = item.querySelector('a[href^="mailto:"]');
      if (a) linkRow(a.getAttribute('href'), clean(a.textContent) || a.getAttribute('href').replace(/^mailto:/, ''));
    } else {
      const a = item.querySelector('a[href]');
      if (a) linkRow(a.getAttribute('href'), clean(a.textContent) || a.getAttribute('href'));
    }
  });

  // optional description / content column
  const desc = element.querySelector('.tribe-events-pro-organizer__meta-description, .tribe-events-pro-organizer__meta-content');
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
    // Without a title row the block would promote the first unlabeled text cell to the
    // header heading; a label cell keeps the description as a text item instead.
    if (hasTitle) cells.push([parts]);
    else cells.push(['About', parts]);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'organizer-details', cells });
  element.replaceWith(block);
}
