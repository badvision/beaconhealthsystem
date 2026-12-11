/* eslint-disable */
/* global WebImporter */

/**
 * alert-banner parser.
 * Source: section.header-notice > ... ul#message-list > li (rotating notices; inactive ones
 * are display:none). One row, one cell per visible notice (text + inline link).
 */

function isHidden(el) {
  const style = (el.getAttribute('style') || '').replace(/\s+/g, '').toLowerCase();
  return style.includes('display:none') || el.hidden;
}

function noticeCell(document, li) {
  const p = document.createElement('p');
  [...li.childNodes].forEach((n) => {
    if (n.nodeType === 8) return;
    p.append(n);
  });
  // tidy link text (source has trailing newlines inside the anchor)
  p.querySelectorAll('a').forEach((a) => {
    a.textContent = a.textContent.replace(/\s+/g, ' ').trim();
  });
  return p;
}

export default function parse(element, { document }) {
  const cells = [];
  let inContent = false;
  const items = [...element.querySelectorAll('#message-list > li, ul.header-notification-bar > li')];
  let visible = items.filter((li) => !isHidden(li) && li.textContent.trim());
  if (!visible.length) visible = items.filter((li) => li.textContent.trim());

  if (visible.length) {
    visible.forEach((li) => cells.push([noticeCell(document, li)]));
  } else if (!element.matches('section.header-notice') && !element.querySelector('.left-section')) {
    // in-content callout (WPBakery row / text column / .becon-section-yellow box; one or more
    // direct children): keep all of its content (heading, paragraphs, links) in one cell
    // instead of only the first link
    const inner = element.querySelector('.becon-section-yellow') || element;
    const cell = document.createElement('div');
    const flow = [...inner.querySelectorAll('h1, h2, h3, h4, h5, h6, p, ul, ol, img')]
      .filter((n) => !n.parentElement.closest('p, ul, ol, h1, h2, h3, h4, h5, h6'));
    (flow.length ? flow : [...inner.childNodes]).forEach((n) => cell.append(n));
    if (cell.textContent.trim() || cell.querySelector('img')) cells.push([cell]);
    inContent = true;
  } else {
    // fallback: any link or text in the left section
    const left = element.querySelector('.left-section') || element;
    const link = left.querySelector('a[href]');
    if (link) cells.push([link]);
    else if (left.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = left.textContent.replace(/\s+/g, ' ').trim();
      cells.push([p]);
    }
  }

  if (!cells.length) return;
  // in-content callouts are the catalog's orange look (pale callout box), not the site notice strip
  const name = inContent ? 'alert-banner (orange)' : 'alert-banner';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
