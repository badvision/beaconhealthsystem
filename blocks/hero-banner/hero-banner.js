import { createOptimizedPicture } from '../../scripts/aem.js';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, true, [{ media: '(min-width: 900px)', width: '2000' }, { width: '900' }]));
  });
}

/**
 * Full-width hero with a background image (or video link) and a content panel.
 * Rows (any order, all optional): a row/cell that only holds a picture is the
 * background; everything else forms the content panel.
 * Options: panel (panel on the right), panel-2 (panel on the left),
 * light (no panel box; text over a fading image).
 * @param {Element} block Block element
 */
export default function decorate(block) {
  const media = document.createElement('div');
  media.className = 'hero-banner-media';
  const content = document.createElement('div');
  content.className = 'hero-banner-content';

  [...block.children].forEach((row) => {
    [...row.children].forEach((cell) => {
      const pic = cell.querySelector('picture');
      const onlyMedia = pic && cell.textContent.trim() === '';
      if (onlyMedia && !media.childElementCount) {
        media.append(pic);
        return;
      }
      const singleCellRow = row.children.length === 1;
      if (pic && !media.childElementCount && singleCellRow) {
        // single mixed cell: lift the first picture out as background
        const wrapper = pic.parentElement;
        media.append(pic);
        if (wrapper && wrapper.tagName === 'P' && !wrapper.innerHTML.trim()) wrapper.remove();
      }
      if (cell.innerHTML.trim()) content.append(...cell.childNodes);
    });
  });

  // background video authored as a plain .mp4 link
  const videoLink = [...content.querySelectorAll('a[href]')].find((a) => {
    const p = a.closest('p');
    return /\.mp4(\?|$)/i.test(a.href) && p && p.textContent.trim() === a.textContent.trim();
  });
  if (videoLink) {
    const video = document.createElement('video');
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute('aria-hidden', 'true');
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) video.autoplay = true;
    const source = document.createElement('source');
    source.src = videoLink.href;
    source.type = 'video/mp4';
    video.append(source);
    media.append(video);
    videoLink.closest('p').remove();
  }

  const children = [];
  if (media.childElementCount) children.push(media);
  else block.classList.add('no-image');
  if (content.innerHTML.trim()) {
    const inner = document.createElement('div');
    inner.className = 'hero-banner-panel';
    inner.append(...content.childNodes);
    content.append(inner);
    children.push(content);
  }

  optimizeImages(media);
  block.replaceChildren(...children);
}
