/* eslint-disable */
/* global WebImporter */

/**
 * photo-gallery parser.
 * Source: Qode advanced image gallery (div.qode-advanced-image-gallery) in masonry/grid layout:
 * div.qode-aig-image > div.qode-aig-image-inner > img (+ optional a link/lightbox, title/caption).
 * Output: one row per photo: [image, caption] (image-only rows when no item has a caption). A link to a page (not a lightbox link to the
 * image file itself) is kept as a sole-link paragraph in the caption cell, which the block uses
 * as the item link. Every image is kept, including lazy-loaded ones (data-src / srcset).
 * Option: the Qode masonry gallery is the image-only "alt" look (variants.json: variant alt).
 */

function clean(t) {
  return (t || '').replace(/[\s ]+/g, ' ').trim();
}

/** Best available URL for an image: runtime src, then lazy attributes, then largest srcset. */
function imageSrc(img) {
  const attr = (n) => {
    const v = img.getAttribute(n);
    return v && !/^data:/.test(v) ? v.trim() : '';
  };
  const direct = attr('src') || attr('data-src') || attr('data-lazy-src') || attr('data-original');
  if (direct) return direct;
  const set = attr('srcset') || attr('data-srcset') || attr('data-lazy-srcset');
  if (!set) return '';
  const candidates = set.split(',').map((c) => {
    const [url, d] = c.trim().split(/\s+/);
    return { url, w: parseFloat(d) || 0 };
  }).filter((c) => c.url);
  candidates.sort((a, b) => b.w - a.w);
  return candidates.length ? candidates[0].url : '';
}

function isImageFile(href) {
  return /\.(jpe?g|png|gif|webp|avif|svg)(\?.*)?$/i.test(href || '');
}

export default function parse(element, { document }) {
  let items = [...element.querySelectorAll('.qode-aig-image')];
  if (!items.length) {
    // fallback: any gallery item wrapper holding an image, else every image on its own
    items = [...element.querySelectorAll('figure, .gallery-item')].filter((i) => i.querySelector('img'));
  }
  if (!items.length) items = [...element.querySelectorAll('img')];

  const cells = [];
  items.forEach((item) => {
    const imgs = item.matches('img') ? [item] : [...item.querySelectorAll('img')];
    imgs.forEach((src, i) => {
      const url = imageSrc(src);
      if (!url) return;
      const img = document.createElement('img');
      img.src = url;
      img.alt = src.getAttribute('alt') || src.getAttribute('title') || '';

      const caption = [];
      if (i === imgs.length - 1 && !item.matches('img')) {
        const capEl = item.querySelector('.qode-aig-image-caption, .qode-aig-title, .aig-gallery-hover, figcaption, .wp-caption-text, .gallery-caption');
        const capText = clean(capEl && capEl.textContent);
        if (capText) {
          const p = document.createElement('p');
          p.textContent = capText;
          caption.push(p);
        }
        const link = item.querySelector('a[href]');
        const href = link && link.getAttribute('href');
        // WordPress gallery items link to attachment pages, which are not migrated
        if (href && !href.startsWith('#') && !isImageFile(href) && !/^javascript:/i.test(href) && !/\/attachment\//.test(href)) {
          const p = document.createElement('p');
          const a = document.createElement('a');
          a.href = href;
          a.textContent = clean(link.textContent) || capText || href;
          p.append(a);
          caption.push(p);
        }
      }
      cells.push([img, caption.length ? caption : '']);
    });
  });

  if (!cells.length) return;
  // no item has a caption/link: single-column rows (image only) rather than an empty column
  if (cells.every((r) => r[1] === '')) cells.forEach((r) => r.pop());
  const name = element.matches('.qode-advanced-image-gallery') ? 'photo-gallery (alt)' : 'photo-gallery';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  // Body text inside the claimed wrapper but outside the gallery itself (WordPress sometimes nests
  // a [gallery] in a caption <dl> followed by the next paragraph) stays as default content after
  // the block. Instances vary (bare div.gallery, wrapper div > dl > dd > gallery + p, WPBakery
  // wpb_gallery), so this only moves what is there.
  const galleryRoots = [...element.querySelectorAll('.gallery, .qode-advanced-image-gallery, .wpb_gallery')];
  const inGallery = (n) => items.some((it) => it !== n && it.contains && it.contains(n))
    || galleryRoots.some((g) => g.contains(n));
  const leftovers = [...element.querySelectorAll('p, h2, h3, h4, h5, h6, ul, ol, blockquote, table')]
    .filter((n) => !items.includes(n) && !inGallery(n) && (clean(n.textContent) || n.querySelector('img')))
    .filter((n, i, all) => !all.some((o) => o !== n && o.contains(n)));
  element.replaceWith(block);
  block.after(...leftovers);
}
