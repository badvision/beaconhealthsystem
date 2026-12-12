/* eslint-disable */
/* global WebImporter */

/**
 * embed-video parser.
 * Sources: WPBakery video rows (div.wpb_video_widget > iframe YouTube/Vimeo) with optional
 * heading/copy, and raw HTML iframes (e.g. a published Google Sheet).
 * Rows (blocks/embed-video README): content before the video -> header rows, then the media
 * row [video link + optional poster], then content after the video -> copy rows.
 * Blue hype-video sections (section-beacon-blue / nd-hype-video-section) use the 'background' option.
 */

function clean(t) {
  return (t || '').replace(/\s+/g, ' ').trim();
}

function normalizeVideoUrl(src) {
  let url = src || '';
  if (url.startsWith('//')) url = `https:${url}`;
  try {
    const u = new URL(url);
    const yt = u.hostname.includes('youtube') || u.hostname.includes('youtu.be');
    if (yt) {
      const m = u.pathname.match(/\/(?:embed|shorts|v)\/([^/?]+)/);
      const id = m ? m[1] : u.searchParams.get('v') || (u.hostname.includes('youtu.be') ? u.pathname.slice(1) : '');
      if (id) return `https://www.youtube.com/watch?v=${id}`;
    }
    if (u.hostname === 'player.vimeo.com') {
      const m = u.pathname.match(/\/video\/(\d+)/);
      const h = u.searchParams.get('h');
      if (m) return `https://vimeo.com/${m[1]}${h ? `/${h}` : ''}`;
    }
    ['enablejsapi', 'origin', 'dnt', 'app_id'].forEach((k) => u.searchParams.delete(k));
    return u.href;
  } catch (e) {
    return url;
  }
}

function mediaSource(element) {
  return element.querySelector('.wpb_video_widget iframe[src], iframe[src*="youtube"], iframe[src*="vimeo"], iframe[src]:not([src*="googletagmanager"]), video[src], video source[src]');
}

export default function parse(element, { document }) {
  // Facebook video plugin: the post URL is on div.fb-video[data-href], the iframe holds the plugin URL
  const fb = element.matches('.fb-video[data-href]') ? element : element.querySelector('.fb-video[data-href]');
  const media = mediaSource(element) || fb;
  if (!media) return;
  const mediaWrap = media.closest('.wpb_video_widget, .wpb_raw_code, .wpb_raw_html, .fb-video') || media;

  const before = [];
  const after = [];
  const seen = [];
  element.querySelectorAll('h1, h2, h3, h4, h5, h6, p, ul, ol, a.button').forEach((n) => {
    if (mediaWrap.contains(n)) return;
    if (seen.some((x) => x.contains(n))) return;
    if (!clean(n.textContent)) return;
    seen.push(n);
    // eslint-disable-next-line no-bitwise
    const isBefore = n.compareDocumentPosition(mediaWrap) & 4; // FOLLOWING
    (isBefore ? before : after).push(n);
  });

  // optional poster: an image near the video that is not part of the copy
  const posterSrc = [...element.querySelectorAll('img[src]')].find((i) => !seen.some((x) => x.contains(i)));
  const mediaCell = [];
  if (posterSrc) {
    const img = document.createElement('img');
    img.src = posterSrc.getAttribute('src');
    img.alt = posterSrc.getAttribute('alt') || '';
    mediaCell.push(img);
  }
  const href = fb ? fb.getAttribute('data-href') : normalizeVideoUrl(media.getAttribute('src'));
  const p = document.createElement('p');
  const a = document.createElement('a');
  a.href = href;
  a.textContent = href;
  p.append(a);
  mediaCell.push(p);

  const cells = [];
  if (before.length) cells.push([before]);
  cells.push([mediaCell]);
  if (after.length) cells.push([after]);

  const isBackground = element.matches('.nd-hype-video-section, .section-beacon-blue');
  // WPBakery service-detail row: video on top, copy (heading, text, CTAs) in a box below
  const isBoxed = !isBackground && element.matches('.service-detail-row') && after.length && !before.length;
  let name = 'embed-video';
  if (isBackground) name = 'embed-video (background)';
  else if (isBoxed) name = 'embed-video (boxed)';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
