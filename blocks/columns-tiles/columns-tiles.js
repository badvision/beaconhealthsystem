import { createOptimizedPicture } from '../../scripts/aem.js';
import { wiringHandle } from '../../scripts/wiring.js';
import { gateInlineEmbed } from '../../scripts/consent.js';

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
    const title = link.textContent.trim() || 'Video';
    const wrap = document.createElement('div');
    wrap.className = 'columns-tiles-video';
    // YouTube/Vimeo are marketing embeds: consent gate (scripts/consent.js)
    gateInlineEmbed({
      block: link.closest('.block') || link.parentElement,
      name: 'columns-tiles',
      frame: wrap,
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
    (link.closest('p') || link).replaceWith(wrap);
    return;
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

  // a heading right under the tile's media (picture paragraph or video): tagged here so the
  // style does not depend on sibling adjacency, which the DA quick-edit canvas breaks
  [...tile.children].forEach((el) => {
    const prev = el.previousElementSibling;
    if (!prev || !el.matches('h2, h3')) return;
    if (prev.matches('.columns-tiles-video') || (prev.matches('p') && prev.querySelector(':scope > picture'))) {
      el.classList.add('columns-tiles-media-heading');
    }
  });

  if (tile.querySelector('picture, .columns-tiles-video')) tile.classList.add('columns-tiles-has-media');
  if (tile.querySelector(':scope > hr')) tile.classList.add('columns-tiles-ruled');
  return tile;
}

/** Swaps same-origin pictures for optimized renditions. */
function optimizePictures(block) {
  block.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

const HEADING = 'h1, h2, h3, h4, h5, h6';
const VIDEO_RE = /\.mp4$|youtu\.?be|vimeo\.com/i;

/** A paragraph holding nothing but one plain (non-video) link: a linked call-out tile. */
function isCallout(el) {
  const a = el.matches('p') && el.children.length === 1 ? el.firstElementChild : null;
  return !!a && a.matches('a[href]:not(.button)') && !VIDEO_RE.test(a.href)
    && !el.matches('.button-wrapper, .button-container')
    && el.textContent.trim() === a.textContent.trim();
}

/** A paragraph holding a picture or a lone video link. */
function isMedia(el) {
  if (!el.matches('p')) return false;
  if (el.querySelector(':scope > picture')) return true;
  const a = el.children.length === 1 ? el.querySelector(':scope > a[href]') : null;
  return !!a && VIDEO_RE.test(a.href);
}

/**
 * Splits one cell that holds a whole flattened mosaic (several tiles in sequence) into
 * tile-sized cells: a lone-link paragraph is its own call-out tile, a heading starts a new
 * tile once the current one has a heading, and media starts one when a heading follows it.
 * @param {Element} cell Authored cell
 * @returns {HTMLElement[]}
 */
function splitFlattened(cell) {
  const tiles = [];
  let current = null;
  const start = () => {
    current = document.createElement('div');
    tiles.push(current);
  };
  [...cell.children].forEach((el) => {
    if (isCallout(el)) {
      const callout = document.createElement('div');
      callout.dataset.callout = 'true';
      callout.append(el);
      tiles.push(callout);
      current = null;
      return;
    }
    const hasHeading = current && current.querySelector(HEADING);
    if (!current
      || (hasHeading && el.matches(HEADING))
      || (hasHeading && isMedia(el) && el.nextElementSibling?.matches(HEADING))) start();
    current.append(el);
  });
  return tiles;
}

export default function decorate(block) {
  const rows = [...block.children];
  const mosaic = block.classList.contains('mosaic');

  // a mosaic whose tiles were all authored into one cell: render it as a flowing mosaic
  const filled = rows.flatMap((r) => [...r.children])
    .filter((c) => c.textContent.trim() || c.querySelector('picture, img'));
  if (!mosaic && rows.length === 1 && filled.length === 1
    && filled[0].querySelectorAll(HEADING).length > 1) {
    const grid = document.createElement('div');
    grid.className = 'columns-tiles-mosaic columns-tiles-flow';
    splitFlattened(filled[0]).forEach((cell) => {
      const tile = buildTile(cell);
      if (!tile) return;
      if (cell.dataset.callout) tile.classList.add('columns-tiles-callout');
      grid.append(tile);
    });
    block.classList.add('mosaic');
    block.replaceChildren(grid);
    optimizePictures(block);
    return;
  }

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

  optimizePictures(block);
}
