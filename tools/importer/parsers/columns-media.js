/* eslint-disable */
/* global WebImporter */

/**
 * columns-media parser.
 * Source: WPBakery rows (div.vc_row) with text and image/video side by side, possibly nested
 * (outer col-sm-12 wrapping an inner row). One row; each leaf column (.wpb_column without
 * nested columns) becomes one cell, in source order. Media cells hold the picture(s) or a
 * lone video link (Vimeo/YouTube iframe src) as the block expects.
 * Options derived from the DOM: .hero-box-outline text panel -> sidebar-light;
 * section-beacon-relief row -> light.
 */

const BLOCK_SEL = 'h1, h2, h3, h4, h5, h6, p, ul, ol, blockquote, table';

function clean(t) {
  return (t || '').replace(/\s+/g, ' ').trim();
}

function videoLink(document, el) {
  let src = el.getAttribute('src') || el.getAttribute('data-src') || '';
  if (!src) {
    const s = el.querySelector('source[src]');
    src = s ? s.getAttribute('src') : '';
  }
  if (!src) return null;
  if (src.startsWith('//')) src = `https:${src}`;
  // drop player tracking params but keep the video id/hash
  try {
    const u = new URL(src);
    ['dnt', 'app_id', 'origin', 'enablejsapi', 'widgetid'].forEach((k) => u.searchParams.delete(k));
    src = u.href;
  } catch (e) { /* keep raw */ }
  const p = document.createElement('p');
  const a = document.createElement('a');
  a.href = src;
  a.textContent = src;
  p.append(a);
  return p;
}

function image(document, i) {
  const img = document.createElement('img');
  img.src = i.getAttribute('src');
  img.alt = i.getAttribute('alt') || '';
  return img;
}

/**
 * An image-only link to a page (not a lightbox link to the image file, e.g. qode-prettyphoto).
 */
function linkedImage(a) {
  const imgs = a.querySelectorAll('img[src]');
  if (imgs.length !== 1) return false;
  const href = a.getAttribute('href') || '';
  if (!href || href.startsWith('#') || a.matches('.qode-prettyphoto, [rel^="prettyPhoto"], [data-rel^="prettyPhoto"]')) return false;
  return !/\.(jpe?g|png|gif|webp|svg)(\?|$)/i.test(href);
}

/** Content of one leaf column in document order. */
function columnContent(document, col) {
  const out = [];
  const taken = [];
  const walk = (node) => {
    [...node.children].forEach((el) => {
      if (['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(el.tagName)) return;
      if (el.matches('iframe, video')) {
        const v = videoLink(document, el);
        if (v) out.push(v);
        return;
      }
      if (el.matches('img')) {
        if (el.getAttribute('src')) out.push(image(document, el));
        return;
      }
      if (el.matches('figcaption')) {
        if (clean(el.textContent)) {
          const p = document.createElement('p');
          p.textContent = clean(el.textContent);
          out.push(p);
        }
        return;
      }
      // invalid nesting in the source (e.g. <h4><blockquote><h5>quote</h5></blockquote></h4>):
      // take the inner block elements instead of the wrapper
      if (el.matches('h1, h2, h3, h4, h5, h6, p') && el.querySelector('blockquote, h1, h2, h3, h4, h5, h6, ul, ol, p')) {
        walk(el);
        return;
      }
      if (el.matches(BLOCK_SEL)) {
        if (!clean(el.textContent)) {
          el.querySelectorAll('img[src]').forEach((i) => out.push(image(document, i)));
          return;
        }
        out.push(el);
        taken.push(el);
        return;
      }
      if (el.matches('a[href]')) {
        // standalone button links (e.g. a.orangeInputBtn inside raw HTML tiles)
        if (clean(el.textContent)) {
          const p = document.createElement('p');
          const a = document.createElement('a');
          a.href = el.getAttribute('href');
          a.textContent = clean(el.textContent);
          p.append(a);
          out.push(p);
        } else if (linkedImage(el)) {
          // image-only link (app-store badges): keep the link; consecutive ones share a paragraph
          const a = document.createElement('a');
          a.href = el.getAttribute('href');
          a.append(image(document, el.querySelector('img[src]')));
          const last = out[out.length - 1];
          if (last && last.matches && last.matches('p[data-linked-images]')) {
            last.append(' ', a);
          } else {
            const p = document.createElement('p');
            p.setAttribute('data-linked-images', '');
            p.append(a);
            out.push(p);
          }
        } else {
          walk(el);
        }
        return;
      }
      // text-only div without block children -> paragraph
      if (el.tagName === 'DIV' && !el.querySelector(`${BLOCK_SEL}, img, iframe, video, a, div`) && clean(el.textContent)) {
        const p = document.createElement('p');
        p.textContent = clean(el.textContent);
        out.push(p);
        return;
      }
      walk(el);
    });
  };
  walk(col);
  out.forEach((el) => el.removeAttribute && el.removeAttribute('data-linked-images'));
  return out;
}

/**
 * Background colour a WPBakery row gets from its vc_custom_* design-options rule in the page's
 * inline <style> (the green-tinted Inspire story panels: rgba(141,198,64,0.15) -> 'yellow' look).
 */
function rowBackground(document, element) {
  const row = element.matches('.vc_row') ? element : element.closest('.vc_row');
  const cls = row && [...row.classList].find((c) => /^vc_custom_\d+$/.test(c));
  if (!cls) return '';
  const css = [...document.querySelectorAll('style')].map((st) => st.textContent || '').join('\n');
  const rule = css.match(new RegExp(`\\.${cls}\\s*\\{([^}]*)\\}`));
  const bg = rule && rule[1].match(/(?:^|;)\s*background-color\s*:\s*([^;!]+)/);
  return bg ? bg[1].trim() : '';
}

/**
 * Two leaf columns, wide text first and a narrow media aside last: vc_col-sm-8 + sm-4 -> sidebar,
 * sm-10 (or 9) + sm-2 (or 3) -> sidebar-2. A narrow media column first (sm-4 + sm-8, e.g. the
 * stroke-care and Mayo Clinic Care Network rows) -> sidebar-left.
 */
function sidebarOption(cols) {
  if (cols.length !== 2) return '';
  const span = (c) => Number(((c.className || '').match(/vc_col-sm-(\d+)(?!\/)/) || [])[1] || 0);
  const [a, b] = cols.map(span);
  const isMedia = (c) => c.querySelector('img, iframe, video')
    && !c.querySelector('h1, h2, h3, h4, h5, h6, p:not(:empty)');
  if (a === 4 && b === 8 && isMedia(cols[0]) && !isMedia(cols[1])) return 'sidebar-left';
  const asideIsMedia = isMedia(cols[1]);
  if (!asideIsMedia) return '';
  if (a === 8 && b === 4) return 'sidebar';
  if ((a === 10 && b === 2) || (a === 9 && b === 3)) return 'sidebar-2';
  return '';
}

/**
 * Yext Pages location 'About' band (div.About-container: .About-info title + plain-text
 * description with blank-line paragraphs + Get Directions CTA | .About-map Mapbox canvas).
 * The canvas map cannot be copied: the map cell becomes a Google Maps query link for the
 * location's address, which the block embeds as a lazy map.
 */
function yextAbout(element, document) {
  const info = element.querySelector('.About-info');
  const text = [];
  const title = info.querySelector('.About-title, h2, h3');
  if (title) {
    const h = document.createElement('h2');
    h.textContent = clean(title.textContent);
    text.push(h);
  }
  const desc = info.querySelector('.About-desc');
  if (desc) {
    if (desc.querySelector('p, ul, ol')) {
      [...desc.children].forEach((c) => { if (clean(c.textContent)) text.push(c); });
    } else {
      desc.textContent.split(/\n\s*\n|\r\n\s*\r\n/).map(clean).filter(Boolean).forEach((t) => {
        const p = document.createElement('p');
        p.textContent = t;
        text.push(p);
      });
    }
  }
  info.querySelectorAll('.About-ctaWrapper a[href]').forEach((a) => {
    const p = document.createElement('p');
    const strong = document.createElement('strong');
    const link = document.createElement('a');
    link.href = a.getAttribute('href');
    link.textContent = clean(a.textContent);
    strong.append(link);
    p.append(strong);
    text.push(p);
  });
  const row = [text];
  const map = element.querySelector('.About-map');
  if (map) {
    const doc = element.ownerDocument;
    const street = doc.querySelector('.Hero .Address-line1, .Address-line1');
    const city = doc.querySelector('.Hero .Address-city, .Address-city');
    const region = doc.querySelector('.Hero .Address-region, .Address-region');
    const zip = doc.querySelector('.Hero .Address-postalCode, .Address-postalCode');
    const parts = [street, city].map((e) => clean(e && e.textContent)).filter(Boolean);
    const tail = [region, zip].map((e) => clean(e && e.textContent)).filter(Boolean).join(' ');
    if (tail) parts.push(tail);
    let q = parts.join(', ');
    if (!q) {
      const lat = map.querySelector('[itemprop="latitude"]');
      const lng = map.querySelector('[itemprop="longitude"]');
      if (lat && lng) q = `${lat.getAttribute('content')},${lng.getAttribute('content')}`;
    }
    if (q) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = `https://maps.google.com/maps?q=${encodeURIComponent(q)}`;
      a.textContent = `Map: ${q}`;
      p.append(a);
      row.push([p]);
    }
  }
  return row;
}

/**
 * A media-only column holding one WPBakery single image shown at its own small size (img width
 * attribute 40-300px, e.g. the 300px Joint Commission Gold Seal, 225px story headshots): the
 * source does not stretch it to the column, so the block gets the small-image option.
 */
function smallImage(cols) {
  return cols.some((c) => {
    if (c.querySelector('h1, h2, h3, h4, h5, h6, p:not(:empty), iframe, video')) return false;
    const imgs = [...c.querySelectorAll('img[src]')];
    if (imgs.length !== 1) return false;
    const w = Number(imgs[0].getAttribute('width') || 0);
    return w >= 40 && w <= 300;
  });
}

/**
 * A media-only column whose one image is centred in its source cell: WPBakery single image
 * aligned centre (vc_align_center), or centred by theme CSS (e.g. a vc_align_left image with a
 * theme class, the access-patient-portals phone) as measured on the live page: the image is narrower
 * than its column and its centre sits on the column's centre.
 */
function centredImage(cols) {
  return cols.some((c) => {
    if (c.querySelector('h1, h2, h3, h4, h5, h6, p:not(:empty), iframe, video')) return false;
    const imgs = [...c.querySelectorAll('img[src]')];
    if (imgs.length !== 1) return false;
    const holder = imgs[0].closest('.wpb_single_image');
    if (holder && holder.matches('.vc_align_center')) return true;
    // theme CSS may still centre it: check the live layout (no live styles: not centred)
    try {
      const live = typeof window !== 'undefined' && window.document;
      const src = imgs[0].getAttribute('src');
      const li = live && [...live.querySelectorAll('img[src]')].find((i) => i.getAttribute('src') === src);
      const box = li && (li.closest('.vc_column-inner') || li.parentElement);
      if (!li || !box) return false;
      const r = li.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      const cs = window.getComputedStyle(box);
      const left = b.left + parseFloat(cs.paddingLeft || 0);
      const right = b.right - parseFloat(cs.paddingRight || 0);
      // centred on the column's content box or on its border box (asymmetric theme padding)
      const mid = (r.left + r.right) / 2;
      return r.width > 0 && r.width < (right - left) - 8
        && Math.min(Math.abs(mid - (left + right) / 2), Math.abs(mid - (b.left + b.right) / 2)) <= 2;
    } catch (e) {
      return false;
    }
  });
}

export default function parse(element, { document }) {
  // services-page header (div.services-page-patient-header: .left-column h1 + excerpt |
  // .right-column linked ad image) -> intro: text | media
  if (element.matches('.services-page-patient-header') || element.querySelector(':scope > .container > .left-column')) {
    const left = element.querySelector('.left-column');
    const right = element.querySelector('.right-column');
    const text = left ? columnContent(document, left) : [];
    const media = [];
    if (right) {
      right.querySelectorAll('img[src]').forEach((i) => {
        const img = image(document, i);
        const a = i.closest('a[href]');
        if (a) {
          const link = document.createElement('a');
          link.href = a.getAttribute('href');
          link.append(img);
          media.push(link);
        } else media.push(img);
      });
      if (!media.length) media.push(...columnContent(document, right));
    }
    const row = [text, media].filter((c) => c.length);
    if (row.length) {
      element.replaceWith(WebImporter.Blocks.createBlock(document, { name: 'columns-media (intro)', cells: [row] }));
      return;
    }
  }
  if (element.querySelector('.About-info')) {
    const row = yextAbout(element, document);
    const block = WebImporter.Blocks.createBlock(document, { name: 'columns-media (image)', cells: [row] });
    element.replaceWith(block);
    return;
  }
  // Leaf columns become cells. A column that wraps an inner row but also holds its own content
  // (e.g. an intro line above a two-list inner row) stays one cell, so that content is kept.
  const all = [...element.querySelectorAll('.wpb_column')];
  const ownContent = (c) => {
    const clone = c.cloneNode(true);
    clone.querySelectorAll('.vc_row').forEach((r) => r.remove());
    return !!clean(clone.textContent) || !!clone.querySelector('img, iframe, video');
  };
  const kept = all.filter((c) => c.querySelector('.wpb_column') && ownContent(c));
  const cols = all.filter((c) => (kept.includes(c) || !c.querySelector('.wpb_column'))
    && !kept.some((k) => k !== c && k.contains(c)));

  let row = cols.map((c) => columnContent(document, c)).filter((c) => c.length);
  if (!row.length) {
    const all = columnContent(document, element);
    if (!all.length) return;
    row = [all];
  }

  let name = 'columns-media';
  const small = cols.length > 1 && smallImage(cols) ? ['small-image'] : [];
  if (cols.length > 1 && centredImage(cols)) small.push('center-image');
  if (element.querySelector('.hero-box-outline')) name = `columns-media (${['sidebar-light', ...small].join(', ')})`;
  else if (element.matches('.section-beacon-relief') || element.closest('.section-beacon-relief')) name = `columns-media (${['light', ...small].join(', ')})`;
  else {
    const options = [...small];
    if (/^rgba?\(\s*141\s*,\s*198\s*,\s*64\b/.test(rowBackground(document, element))) options.push('yellow');
    // news story with a bordered crisis-resources aside (vc_col-sm-9 | sm-3.mental-health-links)
    // emergency 'On My Way' orange call-out window (vc_col-sm-8 text | sm-4 div.beacon-window)
    let sidebar = '';
    if (cols.length === 2 && cols[1].matches('.mental-health-links, :has(.mental-health-links)')) sidebar = 'sidebar-cyan';
    else if (cols.length === 2 && cols[1].querySelector('.beacon-window')) sidebar = 'sidebar-red';
    else sidebar = sidebarOption(cols);
    if (sidebar) options.push(sidebar);
    // option order: layout/colour options first, small-image last
    options.push(...options.splice(0, small.length));
    if (options.length) name = `columns-media (${options.join(', ')})`;
  }

  const block = WebImporter.Blocks.createBlock(document, { name, cells: [row] });
  element.replaceWith(block);
}
