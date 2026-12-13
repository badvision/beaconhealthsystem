/* eslint-disable */
/* global WebImporter */

/**
 * video-native parser.
 * Source: WordPress MediaElement video: div.wp-video > div.mejs-container > ... >
 *   video.wp-video-shortcode[src][poster?] > source[src] (+ fallback a[href]).
 * Output: one row, one cell: link to the video file (MediaElement "?_=N" cache suffix
 * stripped), optional poster image. The whole div.wp-video (including mejs controls)
 * is replaced by the block.
 */

function stripCacheSuffix(href) {
  if (!href) return '';
  return href.trim().replace(/([?&])_=\d+(&|$)/, (m, pre, post) => (post ? pre : '')).replace(/[?&]$/, '');
}

export default function parse(element, { document }) {
  const wrapper = element.closest('.wp-video') || element;
  const video = wrapper.querySelector('video');
  const candidates = [];
  if (video) {
    candidates.push(video.getAttribute('src'));
    video.querySelectorAll('source[src]').forEach((s) => candidates.push(s.getAttribute('src')));
  }
  wrapper.querySelectorAll('a[href]').forEach((a) => candidates.push(a.getAttribute('href')));
  const href = stripCacheSuffix(candidates.find((c) => c && /\.(mp4|m4v|webm|ogv|ogg|mov)(\?|#|$)/i.test(c))
    || candidates.find((c) => c && !c.startsWith('#')));
  if (!href) {
    // no playable source: drop the MediaElement player chrome rather than leave controls behind
    if (wrapper.matches('.wp-video')) wrapper.remove();
    return;
  }

  const content = [];
  const p = document.createElement('p');
  const a = document.createElement('a');
  a.href = href;
  a.textContent = href;
  p.append(a);
  content.push(p);

  const poster = video && video.getAttribute('poster');
  if (poster && !/^data:/.test(poster)) {
    const img = document.createElement('img');
    img.src = poster.trim();
    img.alt = video.getAttribute('title') || video.getAttribute('aria-label') || '';
    content.push(img);
  }

  const figure = wrapper.closest('figure');
  const capEl = figure && figure.querySelector('figcaption');
  if (capEl && capEl.textContent.trim()) {
    const cp = document.createElement('p');
    cp.innerHTML = capEl.innerHTML.trim();
    content.push(cp);
    capEl.remove();
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'video-native', cells: [[content]] });
  wrapper.replaceWith(block);
}
