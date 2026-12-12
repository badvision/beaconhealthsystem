import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * Splits a cell into a media part (leading pictures) and a body part.
 * @param {Element} cell Authored cell
 * @returns {HTMLElement}
 */
function buildItem(cell) {
  const item = document.createElement('div');
  item.className = 'columns-callout-item';
  const children = [...cell.children];
  if (!children.length && cell.textContent.trim()) {
    const p = document.createElement('p');
    p.textContent = cell.textContent.trim();
    children.push(p);
  }
  const isPic = (el) => el.matches('picture') || (el.matches('p') && el.querySelector('picture') && !el.textContent.trim());

  const media = document.createElement('div');
  media.className = 'columns-callout-media';
  const body = document.createElement('div');
  body.className = 'columns-callout-body';

  // leading picture(s) form the media area; everything else is body
  let leading = true;
  children.forEach((el) => {
    if (leading && isPic(el)) media.append(el);
    else {
      leading = false;
      body.append(el);
    }
  });

  if (media.children.length) item.append(media);
  if (body.children.length) item.append(body);
  if (!body.children.length && media.children.length) item.classList.add('columns-callout-image-only');
  if (media.children.length && body.children.length) item.classList.add('columns-callout-card');
  if (body.querySelector('blockquote')) item.classList.add('columns-callout-quote');

  // a card whose body holds exactly one link becomes fully clickable via its heading link
  const links = body.querySelectorAll('a[href]');
  if (links.length === 1 && media.children.length) item.classList.add('columns-callout-linked');
  return item;
}

export default function decorate(block) {
  const list = document.createElement('div');
  list.className = 'columns-callout-list';
  let maxCols = 1;
  [...block.children].forEach((row) => {
    const cells = [...row.children];
    maxCols = Math.max(maxCols, cells.length);
    cells.forEach((cell) => {
      if (!cell.textContent.trim() && !cell.querySelector('picture, img')) return;
      list.append(buildItem(cell));
    });
  });
  block.classList.add(`columns-callout-${maxCols}-cols`);
  block.replaceChildren(list);

  block.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}
