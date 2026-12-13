import { createOptimizedPicture } from '../../scripts/aem.js';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

/** Cell holding only media (picture/img/icon), no text. */
function isMediaCell(cell) {
  return Boolean(cell.querySelector('picture, img, span.icon')) && cell.textContent.trim() === '';
}

/** Paragraph holding exactly one link and no other text. */
function isLinkOnly(el) {
  if (!el || el.tagName !== 'P') return false;
  const links = el.querySelectorAll('a[href]');
  return links.length === 1 && el.textContent.trim() === links[0].textContent.trim();
}

/**
 * Builds one teaser card from a row.
 * @param {Element} row Authored row
 * @returns {HTMLLIElement|null}
 */
function buildCard(row) {
  const cells = [...row.children].filter((c) => c.innerHTML.trim() !== '');
  if (!cells.length) return null;

  const li = document.createElement('li');
  li.className = 'cards-teaser-card';
  const body = document.createElement('div');
  body.className = 'cards-teaser-card-body';

  cells.forEach((cell) => {
    if (isMediaCell(cell) && !li.querySelector('.cards-teaser-card-image')) {
      cell.className = 'cards-teaser-card-image';
      li.append(cell);
    } else {
      body.append(...cell.childNodes);
    }
  });

  // icon authored inline above the heading (light-2 / blue): small leading image paragraph
  const firstEl = body.firstElementChild;
  if (firstEl && firstEl.tagName === 'P' && isMediaCell(firstEl)) firstEl.classList.add('cards-teaser-card-icon');

  // trailing link-only paragraph becomes the CTA footer when there is other content
  const last = body.lastElementChild;
  if (last && body.children.length > 1 && isLinkOnly(last)) last.classList.add('cards-teaser-card-cta');

  if (body.childNodes.length) li.append(body);

  // single destination: whole card is clickable; the link stays the accessible target
  const links = [...li.querySelectorAll('a[href]')];
  if (links.length && new Set(links.map((a) => a.href)).size === 1) {
    li.classList.add('cards-teaser-card-linked');
    li.addEventListener('click', (e) => {
      if (e.target.closest('a, button, summary')) return;
      if (window.getSelection && `${window.getSelection()}`) return;
      links[0].click();
    });
  }

  if (!li.querySelector('.cards-teaser-card-image')) li.classList.add('cards-teaser-card-no-image');
  return li;
}

/**
 * Teaser cards: optional image, heading, text/list and an optional CTA link.
 * Each row is a card: [image] | [heading, text, list, link]. Cells are optional.
 * Options are class tokens (alt, light, light-2, blue, grey, grey-2, image-red-light,
 * cyan, yellow, magenta); colour tokens only expose hooks for the design pass.
 * @param {Element} block Block element
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const card = buildCard(row);
    if (card) ul.append(card);
  });

  // grey: tag/pill link list. Collapse each card to its link.
  if (block.classList.contains('grey')) {
    ul.querySelectorAll('.cards-teaser-card').forEach((li) => {
      const link = li.querySelector('a[href]');
      if (link) {
        link.classList.remove('button');
        li.replaceChildren(link);
        li.classList.add('cards-teaser-pill');
      }
    });
  }

  optimizeImages(ul);
  block.replaceChildren(ul);
}
