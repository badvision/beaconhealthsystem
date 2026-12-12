import { createOptimizedPicture } from '../../scripts/aem.js';
import { wiringHandle } from '../../scripts/wiring.js';
import { gateInlineEmbed } from '../../scripts/consent.js';

const SIDEBAR_OPTIONS = ['sidebar', 'sidebar-light', 'sidebar-2', 'sidebar-3', 'sidebar-4', 'sidebar-cyan', 'sidebar-red'];
const COLLAGE_OPTIONS = ['collage', 'collage-red'];

/**
 * Returns an embeddable URL for a YouTube/Vimeo link, or null.
 * @param {URL} url Link URL
 * @returns {string|null}
 */
function embedUrl(url) {
  const host = url.hostname.replace(/^www\./, '');
  if (host === 'youtu.be') return `https://www.youtube-nocookie.com/embed/${url.pathname.slice(1)}`;
  if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
    const id = url.searchParams.get('v') || url.pathname.split('/').filter(Boolean).pop();
    return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  }
  if (host.endsWith('vimeo.com')) {
    const id = url.pathname.split('/').filter(Boolean).pop();
    return id && /^\d+$/.test(id) ? `https://player.vimeo.com/video/${id}` : null;
  }
  return null;
}

/**
 * Replaces a paragraph holding only a video link with a lazy video element.
 * @param {HTMLAnchorElement} link Video link
 */
function decorateVideoLink(link) {
  let url;
  try {
    url = new URL(link.href, window.location.href);
  } catch (e) {
    return;
  }
  const wrapper = document.createElement('div');
  wrapper.className = 'columns-media-video';
  if (/\.mp4$/i.test(url.pathname)) {
    const video = document.createElement('video');
    video.controls = true;
    video.preload = 'metadata';
    video.src = url.href;
    wrapper.append(video);
  } else {
    const src = embedUrl(url);
    if (!src) return;
    const title = link.textContent.trim() || 'Video';
    // YouTube/Vimeo are marketing embeds: consent gate (scripts/consent.js); the block
    // registers as columns-media-<n> (input consentState) only when it holds one
    gateInlineEmbed({
      block: link.closest('.block') || link.parentElement,
      name: 'columns-media',
      frame: wrapper,
      url: src,
      label: title,
      register: wiringHandle,
      build: () => {
        const iframe = document.createElement('iframe');
        iframe.src = src;
        iframe.loading = 'lazy';
        iframe.title = title;
        iframe.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
        iframe.allowFullscreen = true;
        return iframe;
      },
    });
  }
  const holder = link.closest('p') || link;
  holder.replaceWith(wrapper);
}

/**
 * Classifies one cell as media, collage or text.
 * @param {Element} cell Column cell
 */
function decorateMapLink(link) {
  let url;
  try {
    url = new URL(link.href, window.location.href);
  } catch (e) {
    return;
  }
  const q = url.searchParams.get('q');
  if (!q) return;
  const wrapper = document.createElement('div');
  wrapper.className = 'columns-media-video columns-media-map';
  const iframe = document.createElement('iframe');
  iframe.src = `https://maps.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;
  iframe.title = `Map: ${q}`;
  iframe.loading = 'lazy';
  iframe.referrerPolicy = 'no-referrer-when-downgrade';
  wrapper.append(iframe);
  (link.closest('p') || link).replaceWith(wrapper);
}

function decorateCell(cell) {
  cell.querySelectorAll('a[href]').forEach((a) => {
    const p = a.closest('p');
    const alone = p && p.textContent.trim() === a.textContent.trim() && p.querySelectorAll('a').length === 1;
    if (alone && (/\.mp4$/i.test(a.href) || /youtu\.?be|vimeo\.com/i.test(a.href))) decorateVideoLink(a);
    // a cell holding only a Google Maps query link (maps.google.com/maps?q=...) -> lazy map embed
    else if (alone && cell.textContent.trim() === a.textContent.trim()
      && /^https?:\/\/(maps\.google\.[a-z.]+\/maps|www\.google\.[a-z.]+\/maps)\b/i.test(a.href)) decorateMapLink(a);
  });

  const pictures = cell.querySelectorAll('picture');
  const hasVideo = cell.querySelector('.columns-media-video, video, iframe');
  const textNodes = [...cell.children].filter((el) => !el.querySelector('picture, .columns-media-video, video, iframe')
    && !el.matches('picture, .columns-media-video') && el.textContent.trim());

  if (!cell.textContent.trim() && !pictures.length && !hasVideo) {
    cell.classList.add('columns-media-empty');
    return;
  }
  if (!textNodes.length && (pictures.length || hasVideo)) cell.classList.add('columns-media-img-col');
  else cell.classList.add('columns-media-text-col');
  if (pictures.length > 1) cell.classList.add('columns-media-collage-col');
  if (cell.querySelector('blockquote')) cell.classList.add('columns-media-quote-col');
}

export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;
  const maxCols = Math.max(...rows.map((row) => row.children.length), 1);
  block.classList.add(`columns-media-${maxCols}-cols`);

  rows.forEach((row) => {
    row.classList.add('columns-media-row');
    if (!row.children.length) {
      row.remove();
      return;
    }
    [...row.children].forEach((cell) => decorateCell(cell));
  });

  const isSidebar = SIDEBAR_OPTIONS.some((c) => block.classList.contains(c));
  if (isSidebar) block.classList.add('columns-media-has-sidebar');
  const isCollage = COLLAGE_OPTIONS.some((c) => block.classList.contains(c));
  if (isCollage) block.classList.add('columns-media-has-collage');

  block.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}
