/*
 * Embed Video
 * Embeds a YouTube/Vimeo video (or another iframe-able URL such as a Google Sheet)
 * referenced by a link, with optional heading/text/buttons in other rows/cells.
 * Rows before the media row render above it, rows after it render below.
 * An optional picture in the media cell becomes a click-to-play poster.
 * Options: boxed, background, boxed-grey (layout only).
 *
 * Wire Blocks (registers as `embed-video-<n>`):
 *   input  `consentState`  consent gate (scripts/consent.js): YouTube/Vimeo/Google embeds are
 *                          marketing content; after an explicit decline they wait behind a
 *                          "Load content" placeholder. No decision (the default) loads as before.
 *   output `embedLoaded` {url} once the iframe has loaded.
 */
import { wiringHandle } from '../../scripts/wiring.js';
import { consentGate } from '../../scripts/consent.js';

export const wiringPorts = { inputs: ['consentState'], outputs: ['embedLoaded'] };

const EMBED_HOSTS = [
  { type: 'youtube', test: (u) => /(^|\.)youtube(-nocookie)?\.com$/.test(u.hostname) || u.hostname === 'youtu.be' },
  { type: 'vimeo', test: (u) => /(^|\.)vimeo\.com$/.test(u.hostname) },
  { type: 'google', test: (u) => /^(docs|drive|calendar)\.google\.com$/.test(u.hostname) },
];

function toUrl(href) {
  try {
    return new URL(href, window.location.href);
  } catch (e) {
    return null;
  }
}

function embedType(url) {
  const match = EMBED_HOSTS.find((h) => h.test(url));
  return match ? match.type : 'generic';
}

/**
 * Finds the link to embed: a known video/doc host, else a bare-URL link.
 * @param {Element} block Block element
 * @returns {HTMLAnchorElement|null}
 */
function findEmbedLink(block) {
  const links = [...block.querySelectorAll('a[href]')];
  return links.find((a) => {
    const u = toUrl(a.href);
    return u && embedType(u) !== 'generic';
  }) || links.find((a) => a.textContent.trim() === a.href || a.textContent.trim() === a.getAttribute('href')) || null;
}

function youtubeSrc(url, autoplay) {
  let id = url.searchParams.get('v') || '';
  if (url.hostname === 'youtu.be') [, id] = url.pathname.split('/');
  const embedMatch = url.pathname.match(/\/(embed|shorts|live)\/([^/?]+)/);
  if (!id && embedMatch) [, , id] = embedMatch;
  const params = new URLSearchParams({ rel: '0' });
  if (autoplay) {
    params.set('autoplay', '1');
    params.set('mute', '1');
  }
  return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}?${params}` : url.href;
}

function vimeoSrc(url, autoplay) {
  const id = url.pathname.split('/').filter(Boolean).find((p) => /^\d+$/.test(p));
  if (!id) return url.href;
  return `https://player.vimeo.com/video/${id}${autoplay ? '?autoplay=1&muted=1' : ''}`;
}

function buildIframe(url, type, autoplay) {
  const iframe = document.createElement('iframe');
  let src = url.href;
  if (type === 'youtube') src = youtubeSrc(url, autoplay);
  if (type === 'vimeo') src = vimeoSrc(url, autoplay);
  iframe.src = src;
  iframe.loading = 'lazy';
  iframe.title = `Content from ${url.hostname.replace(/^www\./, '')}`;
  iframe.setAttribute('allow', 'autoplay; fullscreen; picture-in-picture; encrypted-media');
  iframe.setAttribute('allowfullscreen', '');
  return iframe;
}

function loadEmbed(frame, url, type, autoplay, onLoad) {
  if (frame.dataset.loaded === 'true') return;
  frame.dataset.loaded = 'true';
  const iframe = buildIframe(url, type, autoplay);
  if (onLoad) iframe.addEventListener('load', onLoad, { once: true });
  frame.replaceChildren(iframe);
}

export default function decorate(block) {
  const link = findEmbedLink(block);
  if (!link) return;
  const url = toUrl(link.href);
  const type = embedType(url);

  const mediaRow = [...block.children].find((row) => row.contains(link));
  const mediaCell = [...mediaRow.children].find((cell) => cell.contains(link)) || mediaRow;
  const poster = mediaCell.querySelector('picture');

  // drop the link (and its now-empty paragraph) from the media cell
  const linkParent = link.parentElement;
  link.remove();
  if (linkParent && linkParent !== mediaCell
    && !linkParent.textContent.trim() && !linkParent.children.length) {
    linkParent.remove();
  }

  const before = [];
  const after = [];
  let seenMedia = false;
  [...block.children].forEach((row) => {
    if (row === mediaRow) {
      seenMedia = true;
      // leftover copy in the media cell, then any other cells, follow the media
      [...mediaCell.childNodes].forEach((n) => {
        if (poster && (n === poster || n.contains?.(poster))) return;
        if (n.nodeType === Node.ELEMENT_NODE || n.textContent.trim()) after.push(n);
      });
      [...row.children].filter((c) => c !== mediaCell).forEach((c) => after.push(...c.childNodes));
      return;
    }
    const target = seenMedia ? after : before;
    [...row.children].forEach((c) => target.push(...c.childNodes));
  });

  const frame = document.createElement('div');
  frame.className = `embed-video-frame embed-video-${type}`;

  const wire = wiringHandle(block, 'embed-video', wiringPorts);
  let autoplay = false;
  const gate = consentGate({
    wire,
    frame,
    url: url.href,
    label: block.querySelector('h1, h2, h3, h4, h5, h6')?.textContent.trim() || 'Embedded video',
    load: () => loadEmbed(frame, url, type, autoplay, () => {
      wire.emit('embedLoaded', { url: url.href });
    }),
  });

  if (poster) {
    const placeholder = document.createElement('button');
    placeholder.type = 'button';
    placeholder.className = 'embed-video-placeholder';
    placeholder.setAttribute('aria-label', 'Play video');
    placeholder.append(poster);
    const play = document.createElement('span');
    play.className = 'embed-video-play';
    play.setAttribute('aria-hidden', 'true');
    placeholder.append(play);
    placeholder.addEventListener('click', () => {
      autoplay = true;
      gate.request();
    });
    frame.append(placeholder);
  } else {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        observer.disconnect();
        gate.request();
      }
    }, { rootMargin: '200px' });
    observer.observe(frame);
  }

  const children = [];
  if (before.length) {
    const header = document.createElement('div');
    header.className = 'embed-video-header';
    header.append(...before);
    children.push(header);
  }
  const media = document.createElement('div');
  media.className = 'embed-video-media';
  media.append(frame);
  children.push(media);
  if (after.length) {
    const content = document.createElement('div');
    content.className = 'embed-video-content';
    content.append(...after);
    children.push(content);
  }
  block.replaceChildren(...children);
}
