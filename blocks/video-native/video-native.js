/*
 * Video Native
 * Plays a self-hosted video file (mp4/webm/mov) with native browser controls.
 * Content: a link to the video file, optional poster picture, optional caption text.
 * YouTube/Vimeo links are embedded as an iframe as a fallback.
 *
 * Wire Blocks (registers as `video-native-<n>`):
 *   input  `consentState`  the YouTube/Vimeo fallback iframe is a marketing embed (consent
 *                          gate, scripts/consent.js); self-hosted video always plays.
 *   output `embedLoaded` {url} once the player has loaded.
 */
import { wiringHandle } from '../../scripts/wiring.js';
import { consentGate } from '../../scripts/consent.js';

export const wiringPorts = { inputs: ['consentState'], outputs: ['embedLoaded'] };

const VIDEO_TYPES = {
  mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', ogv: 'video/ogg', ogg: 'video/ogg', mov: 'video/quicktime',
};

function toUrl(href) {
  try {
    return new URL(href, window.location.href);
  } catch (e) {
    return null;
  }
}

function extensionOf(url) {
  const match = url.pathname.toLowerCase().match(/\.([a-z0-9]+)$/);
  return match ? match[1] : '';
}

function isHosted(url) {
  return /(^|\.)(youtube\.com|youtu\.be|vimeo\.com)$/.test(url.hostname);
}

function hostedSrc(url) {
  if (/vimeo\.com$/.test(url.hostname)) {
    const id = url.pathname.split('/').filter(Boolean).find((p) => /^\d+$/.test(p));
    return id ? `https://player.vimeo.com/video/${id}` : url.href;
  }
  let id = url.searchParams.get('v') || '';
  if (url.hostname === 'youtu.be') [, id] = url.pathname.split('/');
  return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}?rel=0` : url.href;
}

/**
 * Builds the player for a URL.
 * @param {URL} url Video URL
 * @param {string} [poster] Poster image URL
 * @param {string} label Accessible name
 * @returns {Element}
 */
function buildPlayer(url, poster, label) {
  if (isHosted(url)) {
    const iframe = document.createElement('iframe');
    iframe.src = hostedSrc(url);
    iframe.title = label;
    iframe.loading = 'lazy';
    iframe.setAttribute('allow', 'autoplay; fullscreen; picture-in-picture; encrypted-media');
    iframe.setAttribute('allowfullscreen', '');
    return iframe;
  }
  const video = document.createElement('video');
  video.controls = true;
  video.playsInline = true;
  video.preload = 'metadata';
  video.setAttribute('aria-label', label);
  if (poster) video.poster = poster;
  const source = document.createElement('source');
  source.src = url.href;
  const type = VIDEO_TYPES[extensionOf(url)];
  if (type) source.type = type;
  const fallback = document.createElement('a');
  fallback.href = url.href;
  fallback.textContent = 'Download the video';
  video.append(source, fallback);
  return video;
}

export default function decorate(block) {
  const links = [...block.querySelectorAll('a[href]')];
  const existingVideo = block.querySelector('video source[src], video[src]');
  const link = links.find((a) => {
    const u = toUrl(a.href);
    return u && (VIDEO_TYPES[extensionOf(u)] || isHosted(u));
  }) || links.find((a) => a.textContent.trim() === a.href || a.textContent.trim() === a.getAttribute('href'));

  let url = link ? toUrl(link.href) : null;
  if (!url && existingVideo) url = toUrl(existingVideo.getAttribute('src'));
  if (!url) return;

  const poster = block.querySelector('picture img');
  const posterSrc = poster ? poster.currentSrc || poster.src : '';
  // decorateButtons copies a bare URL into the link title; never use a URL as the accessible name
  const notUrl = (text) => (text && !/^(https?:)?\/\//i.test(text.trim()) ? text.trim() : '');
  const label = poster?.alt || notUrl(link?.title) || notUrl(link?.textContent) || 'Video';

  // gather caption copy: everything that is not the video link, poster or an old video element
  if (link) {
    const holder = link.parentElement;
    link.remove();
    if (holder && !holder.textContent.trim() && !holder.querySelector('picture, img')) holder.remove();
  }
  block.querySelectorAll('picture, video').forEach((el) => {
    const holder = el.parentElement;
    el.remove();
    if (holder && holder.tagName === 'P' && !holder.textContent.trim() && !holder.children.length) holder.remove();
  });
  const caption = document.createElement('div');
  caption.className = 'video-native-caption';
  [...block.children].forEach((row) => {
    [...row.children].forEach((cell) => caption.append(...cell.childNodes));
  });

  const media = document.createElement('div');
  media.className = 'video-native-media';
  const children = [media];
  if (caption.textContent.trim()) children.push(caption);
  block.replaceChildren(...children);

  const wire = wiringHandle(block, 'video-native', wiringPorts);
  const gate = consentGate({
    wire,
    frame: media,
    url: url.href,
    // self-hosted files are first-party; only the hosted (YouTube/Vimeo) fallback is gated
    category: isHosted(url) ? '' : 'functional',
    label,
    load: () => {
      const player = buildPlayer(url, posterSrc, label);
      player.addEventListener(player.tagName === 'VIDEO' ? 'loadedmetadata' : 'load', () => {
        wire.emit('embedLoaded', { url: url.href });
      }, { once: true });
      media.replaceChildren(player);
    },
  });
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    observer.disconnect();
    gate.request();
  }, { rootMargin: '200px' });
  observer.observe(media);
}
