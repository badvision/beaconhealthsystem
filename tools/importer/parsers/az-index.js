/* eslint-disable */
/* global WebImporter */

/**
 * az-index parser (Services landing: "Browse Services by First Letter").
 * Source: div#filter-by-alphabet-container > div.filter-section > h3 + ul.alphabet-navigation
 * (li 'All', 'A'..'Z', plain letters, no links). The block renders its own All/A-Z buttons, so the
 * letter list is dropped; with no authored list the block filters the `ul > li` items of the
 * following section(s) (the Yext service cards, parsed separately by cards-teaser).
 * Output: one row, one cell = heading (level kept) + any real link lists (ul/ol with a[href]).
 */

function clean(t) {
  return (t || '').replace(/\s+/g, ' ').trim();
}

export default function parse(element, { document }) {
  const content = [];

  const heading = [...element.querySelectorAll('h1, h2, h3, h4, h5, h6')].find((h) => clean(h.textContent));
  if (heading) {
    const h = document.createElement(heading.tagName.toLowerCase());
    h.textContent = clean(heading.textContent);
    content.push(h);
  }

  // real link lists only: skip the letter navigation (plain letters / in-page jumps) and nested lists
  element.querySelectorAll('ul, ol').forEach((list) => {
    if (list.matches('.alphabet-navigation') || list.parentElement.closest('ul, ol')) return;
    const items = [...list.querySelectorAll(':scope > li')].map((li) => {
      const a = li.querySelector('a[href]');
      if (!a) return null;
      const href = a.getAttribute('href') || '';
      const text = clean(a.textContent);
      if (!text || href.startsWith('#')) return null;
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = href;
      link.textContent = text;
      item.append(link);
      return item;
    }).filter(Boolean);
    if (!items.length) return;
    const ul = document.createElement('ul');
    ul.append(...items);
    content.push(ul);
  });

  if (!content.length) return;
  const cells = [[content]];
  const block = WebImporter.Blocks.createBlock(document, { name: 'az-index', cells });
  element.replaceWith(block);
}
