/* eslint-disable */
/* global WebImporter */

/**
 * breadcrumbs parser.
 * The block can build its trail from the URL path, but WordPress trails are not path-based
 * (e.g. /breast-cancer/ sits under Services > Beacon Cancer Care), so the source trail is
 * kept as one cell: links separated by " > ", with the current page as trailing plain text.
 * Source shapes: #breadcrumbs (Yoast: a ... > strong.breadcrumb_last) and
 * div.beacon_breadcrumbs (links separated by fa-angle-right icons).
 */
export default function parse(element, { document }) {
  const p = document.createElement('p');
  const links = [...element.querySelectorAll('a[href]')];
  links.forEach((a, i) => {
    if (i > 0) p.append(document.createTextNode(' > '));
    const link = document.createElement('a');
    link.href = a.getAttribute('href');
    link.textContent = a.textContent.replace(/\s+/g, ' ').trim();
    p.append(link);
  });
  const current = element.querySelector('.breadcrumb_last, [aria-current="page"]');
  // current page as plain text: Yoast .breadcrumb_last, else the text after the last link of a
  // raw-HTML trail ('Home > Services > Doctors serving patients in Plymouth, Indiana')
  let currentText = current ? current.textContent.replace(/\s+/g, ' ').trim() : '';
  if (!currentText && links.length) {
    let tail = '';
    for (let n = links[links.length - 1].nextSibling; n; n = n.nextSibling) {
      // text and inline elements only (an HTML comment there reads 'Breadcrumbs library pulls from here')
      if (n.nodeType === 3 || (n.nodeType === 1 && !/^(SCRIPT|STYLE)$/.test(n.tagName))) tail += n.textContent || '';
    }
    currentText = tail.replace(/\s+/g, ' ').replace(/^[\s>»›|/]+/, '').trim();
  }
  if (currentText) {
    if (links.length) p.append(document.createTextNode(' > '));
    p.append(document.createTextNode(currentText));
  }

  const cells = [];
  // empty block when there is no trail: the block builds it from the path
  cells.push([p.childNodes.length ? p : '']);
  const block = WebImporter.Blocks.createBlock(document, { name: 'breadcrumbs', cells });
  element.replaceWith(block);
}
