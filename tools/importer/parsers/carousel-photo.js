/* eslint-disable */
/* global WebImporter */

/**
 * carousel-photo parser.
 * Source: WPBakery flexslider gallery
 * div.wpb_gallery_slides.flexslider > ul.slides > li (img + optional div.qode-image-slider-description).
 * The element may be ul.slides itself or any ancestor wrapper.
 * Output: one row per slide: [image, caption]. Flexslider clones (li.clone) and
 * controls (.flex-control-nav, .flex-direction-nav) are skipped. Images use the largest
 * srcset candidate (src is a 150x150 thumbnail).
 */

function clean(t) {
  return (t || '').replace(/[\s ]+/g, ' ').trim();
}

/** Largest srcset candidate (w or x descriptor), else src / lazy src. */
function imageSrc(img) {
  const attr = (n) => {
    const v = img.getAttribute(n);
    return v && !/^data:/.test(v) ? v.trim() : '';
  };
  const set = attr('srcset') || attr('data-srcset') || attr('data-lazy-srcset');
  if (set) {
    const best = set.split(/,\s+(?=\S)/).map((c) => {
      const [url, d] = c.trim().split(/\s+/);
      return { url, v: parseFloat(d) * (/x$/i.test(d || '') ? 10000 : 1) || 0 };
    }).filter((c) => c.url).sort((a, b) => b.v - a.v)[0];
    if (best && best.v > 0) return best.url;
  }
  return attr('src') || attr('data-src') || attr('data-lazy-src') || attr('data-original');
}

export default function parse(element, { document }) {
  const list = element.matches('ul.slides') ? element : element.querySelector('ul.slides');
  let items = list ? [...list.children].filter((li) => li.tagName === 'LI') : [];
  if (!items.length) items = [...element.querySelectorAll('li')].filter((li) => li.querySelector('img'));
  items = items.filter((li) => !li.classList.contains('clone')
    && !li.closest('.flex-control-nav, .flex-direction-nav, .flex-control-thumbs'));

  const cells = [];
  const seen = new Set();
  items.forEach((li) => {
    const src = li.querySelector('img');
    const url = src ? imageSrc(src) : '';
    if (!url) return;
    const capEl = li.querySelector('.qode-image-slider-description, .flex-caption, figcaption, .wp-caption-text');
    const capText = clean(capEl && capEl.textContent);
    const key = `${url}|${capText}`;
    if (seen.has(key)) return; // guard against unmarked clones
    seen.add(key);

    const img = document.createElement('img');
    img.src = url;
    img.alt = src.getAttribute('alt') || src.getAttribute('title') || '';

    let caption = '';
    if (capText) {
      const paras = [...capEl.querySelectorAll('p')].filter((p) => clean(p.textContent));
      if (paras.length) {
        caption = paras.map((p) => {
          const np = document.createElement('p');
          np.innerHTML = p.innerHTML.trim();
          return np;
        });
      } else {
        const p = document.createElement('p');
        p.textContent = capText;
        caption = [p];
      }
    }
    cells.push([img, caption]);
  });

  if (!cells.length) return;
  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-photo', cells });
  const target = element.matches('ul.slides')
    ? (element.closest('.wpb_gallery_slides, .flexslider') || element)
    : element;
  target.replaceWith(block);
}
