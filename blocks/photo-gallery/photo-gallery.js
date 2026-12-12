import { createOptimizedPicture } from '../../scripts/aem.js';

/*
 * Photo Gallery
 * Responsive grid of photos with optional captions and links.
 * Each row is one photo: picture (any cell), optional caption text, optional link.
 * A cell holding several pictures yields one item per picture.
 * Rows without a picture are kept as an intro above the grid.
 * Options: alt (image-only grid; captions are kept for assistive tech only).
 */

function optimize(picture) {
  const img = picture.querySelector('img');
  if (!img) return picture;
  const url = new URL(img.src, window.location.href);
  if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return picture;
  return createOptimizedPicture(img.src, img.alt, false, [{ media: '(min-width: 900px)', width: '900' }, { width: '750' }]);
}

function isEmptyWrapper(el) {
  return el && el.tagName === 'P' && !el.textContent.trim() && !el.children.length;
}

/**
 * Builds a gallery item.
 * @param {Element} picture Picture element
 * @param {Node[]} captionNodes Caption content
 * @param {string} [href] Optional link target
 * @returns {HTMLLIElement}
 */
function buildItem(picture, captionNodes, href) {
  const li = document.createElement('li');
  li.className = 'photo-gallery-item';
  const figure = document.createElement('figure');
  let media = optimize(picture);
  if (href) {
    const a = document.createElement('a');
    a.href = href;
    a.className = 'photo-gallery-link';
    a.append(media);
    media = a;
  }
  figure.append(media);
  const hasCaption = captionNodes.some((n) => n.textContent.trim());
  if (hasCaption) {
    const caption = document.createElement('figcaption');
    caption.className = 'photo-gallery-caption';
    caption.append(...captionNodes);
    figure.append(caption);
  }
  li.append(figure);
  return li;
}

export default function decorate(block) {
  const list = document.createElement('ul');
  list.className = 'photo-gallery-grid';
  const intro = document.createElement('div');
  intro.className = 'photo-gallery-intro';

  [...block.children].forEach((row) => {
    const pictures = [...row.querySelectorAll('picture')];
    if (!pictures.length) {
      [...row.children].forEach((cell) => intro.append(...cell.childNodes));
      return;
    }

    // a link wrapping or sitting beside the picture becomes the item link
    let href;
    const imageLink = pictures[0].closest('a[href]');
    pictures.forEach((pic) => {
      const a = pic.closest('a[href]');
      const holder = (a || pic).parentElement;
      (a || pic).remove();
      if (isEmptyWrapper(holder)) holder.remove();
    });
    if (imageLink) href = imageLink.href;

    const captionNodes = [];
    [...row.children].forEach((cell) => {
      const links = [...cell.querySelectorAll('a[href]')];
      // a cell that is only a link (no other text) is the item link, not caption
      if (!href && links.length === 1 && cell.textContent.trim() === links[0].textContent.trim()
        && !cell.querySelector('h1, h2, h3, h4, h5, h6')) {
        href = links[0].href;
        return;
      }
      const nodes = [...cell.childNodes]
        .filter((n) => n.nodeType === Node.ELEMENT_NODE || n.textContent.trim());
      captionNodes.push(...nodes);
    });

    if (pictures.length === 1) {
      list.append(buildItem(pictures[0], captionNodes, href));
    } else {
      pictures.forEach((pic, i) => {
        list.append(buildItem(pic, i === pictures.length - 1 ? captionNodes : [], href));
      });
    }
  });

  const children = [];
  if (intro.textContent.trim() || intro.querySelector('img')) children.push(intro);
  children.push(list);
  block.replaceChildren(...children);
}
