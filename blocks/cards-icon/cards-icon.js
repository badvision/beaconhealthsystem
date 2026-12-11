import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * Optimizes same-origin, non-SVG images; keeps authored pictures otherwise.
 * @param {Element} root Element to scan
 */
function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '200' }]));
  });
}

/**
 * True when the cell only holds an icon (picture, img or span.icon) and no text.
 * @param {Element} cell Cell element
 */
function isIconCell(cell) {
  if (!cell) return false;
  const hasMedia = cell.querySelector('picture, img, span.icon');
  return Boolean(hasMedia) && cell.textContent.trim() === '';
}

/**
 * Cards with a small icon, a linked heading and optional text/CTA.
 * Row: [icon] | [heading, text, optional link]. Either cell may be missing.
 * @param {Element} block Block element
 */
export default function decorate(block) {
  const ul = document.createElement('ul');

  [...block.children].forEach((row) => {
    const cells = [...row.children].filter((c) => c.innerHTML.trim() !== '');
    if (!cells.length) return;

    const li = document.createElement('li');
    li.className = 'cards-icon-card';

    let iconCell = cells.find(isIconCell);
    if (!iconCell) {
      // icon authored inside the body cell (first child is only an image)
      const first = cells[0].firstElementChild;
      if (first && isIconCell(first)) {
        iconCell = document.createElement('div');
        iconCell.append(first);
      }
    }

    if (iconCell) {
      iconCell.className = 'cards-icon-card-icon';
      li.append(iconCell);
    }

    const body = document.createElement('div');
    body.className = 'cards-icon-card-body';
    cells.filter((c) => c !== iconCell).forEach((c) => body.append(...c.childNodes));
    if (body.childNodes.length) li.append(body);

    // single destination: make the whole card the click target
    const links = [...li.querySelectorAll('a[href]')];
    const hrefs = new Set(links.map((a) => a.href));
    if (hrefs.size === 1) {
      li.classList.add('cards-icon-card-linked');
      const [primary] = links;
      li.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        primary.click();
      });
    }

    // a trailing standalone link becomes the card CTA
    const lastP = body.lastElementChild;
    if (lastP && lastP.tagName === 'P' && lastP.querySelector('a')
      && lastP.textContent.trim() === lastP.querySelector('a').textContent.trim()
      && body.children.length > 1) {
      lastP.classList.add('cards-icon-card-cta');
    }

    ul.append(li);
  });

  optimizeImages(ul);
  block.replaceChildren(ul);
}
