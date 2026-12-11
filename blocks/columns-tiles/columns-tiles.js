import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * Converts a paragraph that holds only a YouTube/Vimeo/mp4 link into a lazy player.
 * @param {HTMLAnchorElement} link Video link
 */
function decorateVideo(link) {
  let url;
  try {
    url = new URL(link.href, window.location.href);
  } catch (e) {
    return;
  }
  const host = url.hostname.replace(/^www\./, '');
  let el;
  if (/\.mp4$/i.test(url.pathname)) {
    el = document.createElement('video');
    el.controls = true;
    el.preload = 'metadata';
    el.src = url.href;
  } else {
    let src = null;
    if (host === 'youtu.be') src = `https://www.youtube-nocookie.com/embed/${url.pathname.slice(1)}`;
    else if (host.endsWith('youtube.com')) {
      const id = url.searchParams.get('v') || url.pathname.split('/').filter(Boolean).pop();
      if (id) src = `https://www.youtube-nocookie.com/embed/${id}`;
    } else if (host.endsWith('vimeo.com')) {
      const id = url.pathname.split('/').filter(Boolean).pop();
      if (/^\d+$/.test(id || '')) src = `https://player.vimeo.com/video/${id}`;
    }
    if (!src) return;
    el = document.createElement('iframe');
    el.src = src;
    el.loading = 'lazy';
    el.title = link.textContent.trim() || 'Video';
    el.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
    el.allowFullscreen = true;
  }
  const wrap = document.createElement('div');
  wrap.className = 'columns-tiles-video';
  wrap.append(el);
  (link.closest('p') || link).replaceWith(wrap);
}

/**
 * Turns an authored cell into a tile.
 * @param {Element} cell Authored cell
 * @returns {HTMLElement|null}
 */
function buildTile(cell) {
  if (!cell.textContent.trim() && !cell.querySelector('picture, img')) return null;
  const tile = document.createElement('div');
  tile.className = 'columns-tiles-tile';
  tile.append(...cell.childNodes);

  tile.querySelectorAll('p > a[href]').forEach((a) => {
    const p = a.parentElement;
    if (p.textContent.trim() !== a.textContent.trim()) return;
    if (/\.mp4$/i.test(a.href) || /youtu\.?be|vimeo\.com/i.test(a.href)) decorateVideo(a);
  });

  if (tile.querySelector('picture, .columns-tiles-video')) tile.classList.add('columns-tiles-has-media');
  if (tile.querySelector(':scope > hr')) tile.classList.add('columns-tiles-ruled');
  return tile;
}

export default function decorate(block) {
  const rows = [...block.children];
  const mosaic = block.classList.contains('mosaic');

  if (mosaic) {
    // mosaic: cell N of every row stacks into column N (staggered, independent heights)
    const colCount = Math.max(1, ...rows.map((r) => r.children.length));
    const columns = Array.from({ length: colCount }, () => {
      const col = document.createElement('div');
      col.className = 'columns-tiles-col';
      return col;
    });
    rows.forEach((row) => {
      [...row.children].forEach((cell, i) => {
        const tile = buildTile(cell);
        if (tile) columns[i].append(tile);
      });
    });
    const grid = document.createElement('div');
    grid.className = 'columns-tiles-mosaic';
    columns.filter((c) => c.children.length).forEach((c) => grid.append(c));
    block.replaceChildren(grid);
  } else {
    // default: every row is a band of tiles; a lone tile spans the full width
    const bands = rows.map((row) => {
      const band = document.createElement('div');
      band.className = 'columns-tiles-row';
      [...row.children].forEach((cell) => {
        const tile = buildTile(cell);
        if (tile) band.append(tile);
      });
      band.classList.add(`columns-tiles-row-${band.children.length}`);
      return band;
    }).filter((band) => band.children.length);
    block.replaceChildren(...bands);
  }

  block.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}
