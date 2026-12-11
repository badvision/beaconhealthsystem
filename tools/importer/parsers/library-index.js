/* eslint-disable */
/* global WebImporter */

/**
 * library-index parser (Health Library landing).
 * Minimal per blocks/library-index README: first-party intro (heading + intro paragraphs) and
 * the category link list (div.library-block: heading link + short Beacon description).
 * Licensed Mayo Clinic content (featured articles, excerpts, search widgets, iframes) is
 * deliberately not copied.
 */

function clean(t) {
  return (t || '').replace(/\s+/g, ' ').trim();
}

export default function parse(element, { document }) {
  const cells = [];

  // intro: heading + paragraphs that precede the category grid, outside Mayo widgets
  const intro = [];
  const main = element.querySelector('.library-main, .vc_col-sm-8') || element;
  main.querySelectorAll('h1, p').forEach((n) => {
    // (the wrapper itself carries .mayo-inner-page, so only test inner Mayo widgets)
    const widget = n.closest('.library-block-container, .library-result-list, .library-home-featured, [class*="mayo-"]');
    if (widget && widget !== element && element.contains(widget)) return;
    if (n.closest('.vc_col-sm-4')) return; // "Featured" Mayo sidebar
    if (!clean(n.textContent)) return;
    intro.push(n);
  });
  if (intro.length) cells.push([intro]);

  // category links
  element.querySelectorAll('.library-block').forEach((b) => {
    const a = b.querySelector('h1 a[href], h2 a[href], h3 a[href], h4 a[href]') || b.querySelector('a[href]');
    if (!a) return;
    const title = clean(a.textContent) || clean((b.querySelector('h1, h2, h3, h4') || {}).textContent);
    if (!title) return;
    const p = document.createElement('p');
    const link = document.createElement('a');
    link.href = a.getAttribute('href');
    link.textContent = title;
    p.append(link);
    const desc = b.querySelector('.library-block-content > p, p');
    const content = [p];
    if (desc && clean(desc.textContent)) {
      const d = document.createElement('p');
      d.textContent = clean(desc.textContent);
      content.push(d);
    }
    cells.push([content]);
  });

  if (!cells.length) return;
  const block = WebImporter.Blocks.createBlock(document, { name: 'library-index', cells });
  element.replaceWith(block);
}
