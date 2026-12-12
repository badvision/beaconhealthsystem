/* eslint-disable */
/* global WebImporter */

/**
 * embed-form parser.
 * Source: WPBakery row (#inspire-row-id-header and similar) with an image column and a text
 * column holding a heading plus a third-party form (Blackbaud BBox raw-JS widget, or an iframe).
 * Cells (blocks/embed-form README, any order): [picture] | [heading, intro text, form URL link].
 * The form URL is the iframe src, else the third-party script src, else the form action.
 * The rendered form markup / "unavailable" fallback message is not copied.
 */

const IGNORE_SCRIPT = /googletagmanager|google-analytics|gtag|facebook|doubleclick|hotjar|wp-content\/plugins|jquery/i;

function clean(t) {
  return (t || '').replace(/\s+/g, ' ').trim();
}

function absolute(src, document) {
  if (!src) return '';
  if (src.startsWith('//')) return `https:${src}`;
  try {
    return new URL(src, (document.location && document.location.href && !/^about:/.test(document.location.href))
      ? document.location.href : 'https://www.beaconhealthsystem.org/').href;
  } catch (e) {
    return src;
  }
}

function formUrl(element, document) {
  const iframe = [...element.querySelectorAll('iframe[src], iframe[data-src]')]
    .find((f) => !/googletagmanager|doubleclick/.test(f.getAttribute('src') || f.getAttribute('data-src')));
  if (iframe) return absolute(iframe.getAttribute('src') || iframe.getAttribute('data-src'), document);
  const script = [...element.querySelectorAll('script[src]')]
    .find((s) => !IGNORE_SCRIPT.test(s.getAttribute('src')));
  if (script) return absolute(script.getAttribute('src'), document);
  // inline loader scripts (e.g. Blackbaud bbox) reference their library URL in the code
  const inline = [...element.querySelectorAll('script:not([src])')]
    .map((s) => s.textContent || '')
    .map((t) => (t.match(/https?:\/\/[^'"\s)]+/g) || []).find((u) => !IGNORE_SCRIPT.test(u)))
    .find(Boolean);
  if (inline) return inline;
  const form = element.querySelector('form[action]');
  if (form && form.getAttribute('action') && form.getAttribute('action') !== '#') return absolute(form.getAttribute('action'), document);
  if (element.querySelector('#bbox-root')) return 'https://bbox.blackbaudhosting.com/webforms/bbox-min.js';
  return '';
}

export default function parse(element, { document }) {
  const formHost = element.querySelector('#bbox-root, form, iframe, .wpb_raw_js, .wpb_raw_html');

  // picture: first content image outside the form widget
  const srcImg = [...element.querySelectorAll('img[src]')].find((i) => !(formHost && formHost.contains(i)));
  let picture = '';
  if (srcImg) {
    picture = document.createElement('img');
    picture.src = srcImg.getAttribute('src');
    picture.alt = srcImg.getAttribute('alt') || '';
  }

  // heading + intro text outside the form widget
  const text = [];
  element.querySelectorAll('h1, h2, h3, h4, h5, h6, p, ul, ol').forEach((n) => {
    if (formHost && formHost.contains(n)) return;
    if (n.closest('form, #bbox-root')) return;
    if (text.some((x) => x.contains(n))) return;
    if (!clean(n.textContent)) return;
    text.push(n);
  });

  // news posts: a bare form widget (no picture, no heading/intro around it) is the `alt` look
  const bare = !picture && !text.length && !!element.closest('article.post');
  let url = formUrl(element, document);
  // keep the Blackbaud form part id (bbox.showForm('<id>')) with the URL so it is not lost
  const inlineCode = [...element.querySelectorAll('script:not([src])')].map((s) => s.textContent || '').join('\n');
  const bboxId = (inlineCode.match(/showForm\(\s*['"]([0-9a-f-]{20,})['"]/i) || [])[1]
    || (element.querySelector('#partId') && element.querySelector('#partId').getAttribute('value'));
  if (url && bboxId && /blackbaud/i.test(url) && !url.includes('#')) url = `${url}#form=${bboxId}`;
  if (url) {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = url;
    a.textContent = url;
    p.append(a);
    text.push(p);
  }

  if (!picture && !text.length) return;
  const cells = [[picture, text]];
  const block = WebImporter.Blocks.createBlock(document, { name: bare ? 'embed-form (alt)' : 'embed-form', cells });
  element.replaceWith(block);
}
