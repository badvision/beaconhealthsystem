/* eslint-disable */
/* global WebImporter */

/**
 * breadcrumbs parser.
 * The block can build its trail from the URL path, but WordPress trails are not path-based
 * (e.g. /breast-cancer/ sits under Services > Beacon Cancer Care), so the source trail is
 * kept as one cell: links separated by " > ", with the current page as trailing plain text.
 * Source shapes: #breadcrumbs (Yoast: a ... > strong.breadcrumb_last) and
 * div.beacon_breadcrumbs (links separated by fa-angle-right icons).
 * A raw-HTML trail band (div.breadcrumb-bkgd > .inspire-breadcrumb, story/landing pages) takes
 * its colour from the page's inline <style>: a dark band (#53565a, white links) becomes the
 * `breadcrumbs (dark)` variant; the light grey band (#cfcfcd) is the default bar.
 */

// variant of a raw-HTML trail band from the `.breadcrumb-bkgd { background-color }` page rule
function bandVariant(element, document) {
  const band = element.matches('.breadcrumb-bkgd') ? element
    : element.closest('.breadcrumb-bkgd') || element.querySelector('.breadcrumb-bkgd');
  if (!band) return '';
  const css = [...document.querySelectorAll('style')].map((st) => st.textContent || '').join('\n');
  const rule = css.match(/\.breadcrumb-bkgd\s*\{([^}]*)\}/i);
  const hex = rule && (rule[1].match(/background(?:-color)?\s*:\s*#([0-9a-f]{6}|[0-9a-f]{3})\b/i) || [])[1];
  if (!hex) return '';
  const full = hex.length === 3 ? hex.split('').map((c) => c + c).join('') : hex;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  // perceived brightness (0-255): #53565a ~ 85 (dark band), #cfcfcd ~ 207 (default grey bar)
  return (0.299 * r + 0.587 * g + 0.114 * b) < 128 ? 'dark' : '';
}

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
  const variant = bandVariant(element, document);
  const name = variant ? `breadcrumbs (${variant})` : 'breadcrumbs';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
