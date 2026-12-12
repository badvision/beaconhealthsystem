import { createOptimizedPicture } from '../../scripts/aem.js';
import { wiringHandle } from '../../scripts/wiring.js';
import { consentGate, embedPorts } from '../../scripts/consent.js';

const VIDEO_HOSTS = /(?:^|\.)(youtube\.com|youtu\.be|vimeo\.com)$/i;

/** Builds a privacy-friendly embed URL for YouTube/Vimeo links, else null. */
function videoEmbedUrl(href) {
  let url;
  try {
    url = new URL(href, window.location.href);
  } catch (e) {
    return null;
  }
  if (!VIDEO_HOSTS.test(url.hostname)) return null;
  if (/vimeo\.com$/i.test(url.hostname)) {
    const id = url.pathname.split('/').filter(Boolean).pop();
    return id && /^\d+$/.test(id) ? `https://player.vimeo.com/video/${id}` : null;
  }
  let id = url.searchParams.get('v');
  if (!id && /youtu\.be$/i.test(url.hostname)) [, id] = url.pathname.split('/');
  if (!id && url.pathname.startsWith('/embed/')) [, , id] = url.pathname.split('/');
  return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : null;
}

function lazyEmbed(container, src, title, block) {
  // YouTube/Vimeo are marketing embeds: consent gate (scripts/consent.js); the block
  // registers as venue-details-<n> (input consentState) only when it holds a video
  const wire = block ? wiringHandle(block, 'venue-details', embedPorts) : null;
  const gate = consentGate({
    wire,
    frame: container,
    url: src,
    label: title || 'Venue video',
    load: () => {
      const iframe = document.createElement('iframe');
      iframe.src = src;
      iframe.title = title || 'Venue video';
      iframe.loading = 'lazy';
      iframe.allow = 'encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      iframe.addEventListener('load', () => {
        if (wire) wire.emit('embedLoaded', { url: src });
      }, { once: true });
      container.replaceChildren(iframe);
    },
  });
  const load = () => gate.request();
  if (!('IntersectionObserver' in window)) {
    load();
    return;
  }
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      io.disconnect();
      load();
    }
  });
  io.observe(container);
}

/**
 * Venue details: address, directions/website/phone links, optional map image link
 * and optional YouTube/Vimeo video. No map APIs are loaded.
 * @param {Element} block The block element
 */
export default function decorate(block) {
  const info = document.createElement('div');
  info.className = 'venue-details-info';
  const links = document.createElement('ul');
  links.className = 'venue-details-links';
  const media = document.createElement('div');
  media.className = 'venue-details-media';
  // free text after the address (opening hours, notes): source venue meta-content
  const description = document.createElement('div');
  description.className = 'venue-details-description';

  [...block.children].forEach((row) => {
    [...row.children].forEach((cell) => {
      if (!cell.textContent.trim() && !cell.querySelector('picture, img')) return;

      const pic = cell.querySelector('picture');
      if (pic) {
        const link = cell.querySelector('a[href]');
        if (link) {
          const a = document.createElement('a');
          a.href = link.href;
          a.target = '_blank';
          a.rel = 'noopener';
          a.setAttribute('aria-label', link.textContent.trim() || 'Open map');
          a.append(pic);
          media.append(a);
        } else {
          media.append(pic);
        }
        return;
      }

      const cellLinks = [...cell.querySelectorAll('a[href]')];
      const linkText = cellLinks.map((l) => l.textContent).join('').replace(/\s/g, '');
      const onlyLinks = cellLinks.length && linkText.length >= cell.textContent.replace(/\s/g, '').length;
      if (onlyLinks) {
        cellLinks.forEach((a) => {
          const embed = videoEmbedUrl(a.href);
          if (embed) {
            const wrap = document.createElement('div');
            wrap.className = 'venue-details-video';
            wrap.append(a);
            lazyEmbed(wrap, embed, a.textContent.trim(), block);
            media.append(wrap);
            return;
          }
          a.classList.remove('button', 'primary', 'secondary');
          const li = document.createElement('li');
          const href = a.getAttribute('href') || '';
          if (href.startsWith('tel:')) li.className = 'venue-details-phone';
          else if (/maps|directions/i.test(href) || /direction|map/i.test(a.textContent)) li.className = 'venue-details-directions';
          else li.className = 'venue-details-website';
          li.append(a);
          links.append(li);
        });
        return;
      }
      // the first info cell of plain lines (text + <br>, optionally in one <p>) is the address
      const kids = [...cell.children];
      const lines = kids.length === 1 && kids[0].tagName === 'P' ? kids[0] : cell;
      const plain = [...lines.childNodes].every((n) => (n.nodeType === 3) || ['BR', 'SPAN', 'ABBR'].includes(n.nodeName));
      if (plain && !info.childNodes.length) {
        const address = document.createElement('address');
        address.append(...lines.childNodes);
        info.append(address);
        return;
      }
      description.append(...cell.childNodes);
    });
  });

  // no plain address cell: loose inline text (no headings, paragraphs or lists) is the address
  if (!info.childNodes.length && description.childNodes.length
    && !description.querySelector('h1, h2, h3, h4, h5, h6, p, ul, ol')) {
    const address = document.createElement('address');
    address.append(...description.childNodes);
    info.append(address);
  }
  // source order: address, its directions/website/phone links, then the free text
  if (links.children.length) info.append(links);
  if (description.childNodes.length) info.append(description);

  media.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });

  const children = [];
  if (info.childNodes.length) children.push(info);
  if (media.children.length) children.push(media);
  block.replaceChildren(...children);
}
