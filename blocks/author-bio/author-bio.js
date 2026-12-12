import { createOptimizedPicture, getMetadata } from '../../scripts/aem.js';

/**
 * Author bio box: photo + "About <name>" heading + bio text.
 * Accepts any cell order; the picture becomes the photo, the first heading
 * (or first strong/short line) the name, everything else the bio.
 */
export default function decorate(block) {
  const picture = block.querySelector('picture');
  let heading = block.querySelector('h1, h2, h3, h4, h5, h6');
  const bio = document.createElement('div');
  bio.className = 'author-bio-text';

  block.querySelectorAll(':scope > div > div').forEach((cell) => {
    [...cell.childNodes].forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE && !node.textContent.trim()) return;
      const picWrapper = picture && node.nodeType === Node.ELEMENT_NODE
        && node.contains(picture) && node.textContent.trim() === '';
      if (node === heading || picWrapper) return;
      if (node === picture) return;
      bio.append(node);
    });
  });

  if (!heading) {
    const first = bio.firstElementChild;
    const strong = first && first.querySelector('strong, b');
    if (first && strong && strong.textContent.trim() === first.textContent.trim()) {
      heading = document.createElement('h3');
      heading.textContent = first.textContent.trim();
      first.remove();
    } else {
      const name = getMetadata('author');
      if (name) {
        heading = document.createElement('h3');
        heading.textContent = `About ${name}`;
      }
    }
  }
  if (heading) {
    heading.classList.add('author-bio-name');
    if (!/^about\s/i.test(heading.textContent.trim())) {
      heading.textContent = `About ${heading.textContent.trim()}`;
    }
  }

  const children = [];
  if (picture) {
    const photo = document.createElement('div');
    photo.className = 'author-bio-photo';
    const img = picture.querySelector('img');
    const url = img ? new URL(img.src, window.location.href) : null;
    if (img && url.origin === window.location.origin && !/\.svg$/i.test(url.pathname)) {
      photo.append(createOptimizedPicture(img.src, img.alt || (heading ? heading.textContent : ''), false, [{ width: '200' }]));
    } else {
      photo.append(picture);
    }
    children.push(photo);
  }
  if (heading) children.push(heading);
  children.push(bio);
  block.replaceChildren(...children);
  block.classList.toggle('author-bio-no-photo', !picture);
}
