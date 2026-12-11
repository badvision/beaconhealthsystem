import { createOptimizedPicture, loadScript } from '../../scripts/aem.js';

/*
 * Embed Form
 * Embeds a third-party hosted form (iframe) referenced by a link, with an optional
 * image and heading/intro text. Default layout: image beside heading + form.
 * Options: alt (form-only layout: single narrow column, any image stacks above).
 */

function toUrl(href) {
  try {
    return new URL(href, window.location.href);
  } catch (e) {
    return null;
  }
}

/**
 * Picks the form link: a bare-URL link first, else the first external link,
 * else the last link in the block.
 * @param {Element} block Block element
 * @returns {HTMLAnchorElement|null}
 */
function findFormLink(block) {
  const links = [...block.querySelectorAll('a[href]')].filter((a) => toUrl(a.href));
  if (!links.length) return null;
  const bare = links.find((a) => {
    const text = a.textContent.trim();
    return text === a.href || text === a.getAttribute('href');
  });
  if (bare) return bare;
  const external = links.find((a) => toUrl(a.href).origin !== window.location.origin);
  return external || links[links.length - 1];
}

/**
 * Blackbaud (Online Express) donation forms can't be iframed: the source embeds them with
 * bbox-min.js plus a #bbox-root container. The authored link is the script URL with the form
 * id in its hash: https://bbox.blackbaudhosting.com/webforms/bbox-min.js#form=<id>
 * @param {URL} url Form link URL
 * @returns {{script: string, formId: string}|null}
 */
function blackbaudForm(url) {
  if (!/(^|\.)blackbaudhosting\.com$/i.test(url.hostname) || !/bbox-min\.js$/i.test(url.pathname)) return null;
  const formId = new URLSearchParams(url.hash.replace(/^#/, '')).get('form');
  if (!formId || !/^[0-9a-f-]{8,}$/i.test(formId)) return null;
  return { script: `${url.origin}${url.pathname}`, formId };
}

function renderBlackbaud(frame, { script, formId }) {
  if (document.getElementById('bbox-root')) return; // one Blackbaud form per page
  const root = document.createElement('div');
  root.id = 'bbox-root';
  frame.prepend(root);
  window.bboxInit = () => {
    if (window.bbox && typeof window.bbox.showForm === 'function') window.bbox.showForm(formId);
  };
  loadScript(script, { async: '' }).catch(() => {
    root.remove();
  });
}

function optimizePictures(container) {
  container.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

export default function decorate(block) {
  const link = findFormLink(block);
  const url = link ? toUrl(link.href) : null;
  const title = block.querySelector('h1, h2, h3, h4, h5, h6')?.textContent.trim();

  const pictures = [...block.querySelectorAll('picture')];
  const media = document.createElement('div');
  media.className = 'embed-form-image';
  pictures.forEach((pic) => {
    const holder = pic.parentElement;
    media.append(pic);
    if (holder && holder.tagName === 'P' && !holder.textContent.trim() && !holder.children.length) holder.remove();
  });

  if (link) {
    const holder = link.parentElement;
    link.remove();
    if (holder && holder.tagName === 'P' && !holder.textContent.trim() && !holder.children.length) holder.remove();
  }

  const content = document.createElement('div');
  content.className = 'embed-form-content';
  [...block.children].forEach((row) => {
    [...row.children].forEach((cell) => content.append(...cell.childNodes));
  });

  if (url) {
    const frame = document.createElement('div');
    frame.className = 'embed-form-frame';
    const fallback = document.createElement('p');
    fallback.className = 'embed-form-fallback';
    const a = document.createElement('a');
    a.href = url.href;
    a.textContent = title ? `Open the ${title} form` : 'Open the form';
    a.target = '_blank';
    a.rel = 'noopener';
    fallback.append(a);
    frame.append(fallback);
    content.append(frame);

    const blackbaud = blackbaudForm(url);
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      if (blackbaud) {
        renderBlackbaud(frame, blackbaud);
        return;
      }
      const iframe = document.createElement('iframe');
      iframe.src = url.href;
      iframe.title = title || `Form from ${url.hostname.replace(/^www\./, '')}`;
      iframe.loading = 'lazy';
      iframe.setAttribute('allow', 'payment');
      frame.prepend(iframe);
    }, { rootMargin: '200px' });
    observer.observe(frame);
  }

  optimizePictures(media);
  const children = [];
  if (media.children.length) children.push(media);
  children.push(content);
  block.classList.toggle('embed-form-has-image', children.length > 1);
  block.replaceChildren(...children);
}
