/* eslint-disable */
/* global WebImporter */

/**
 * author-bio parser.
 * Source: WordPress/Qode author box at the end of news posts:
 * div.author_description > div.author_description_inner >
 *   div.image > img.avatar (gravatar), h5.author_name > span.fu "About <Name>",
 *   div.author_text_holder > div.author_text (bio <p>s, sometimes bare text, sometimes empty).
 * Output: one row: [photo, heading (h3 "About <Name>") + bio paragraphs].
 * With no photo the first cell is left empty (the block accepts any cell content/order).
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
  const set = attr('srcset') || attr('data-srcset');
  if (set) {
    const best = set.split(/,\s+(?=\S)/).map((c) => {
      const [url, d] = c.trim().split(/\s+/);
      return { url, v: parseFloat(d) * (/x$/i.test(d || '') ? 10000 : 1) || 0 };
    }).filter((c) => c.url).sort((a, b) => b.v - a.v)[0];
    if (best && best.v > 0) return best.url;
  }
  return attr('src') || attr('data-src') || attr('data-lazy-src');
}

const INLINE = /^(A|ABBR|B|BR|CITE|CODE|EM|I|SMALL|SPAN|STRONG|SUB|SUP|U|MARK|TIME|Q|S)$/;

/** Copies bio content, wrapping bare text / inline runs in <p>. */
function bioNodes(holder, document) {
  const out = [];
  if (!holder) return out;
  let para = null;
  const flush = () => {
    if (para && clean(para.textContent)) out.push(para);
    para = null;
  };
  [...holder.childNodes].forEach((node) => {
    if (node.nodeType === 3 || (node.nodeType === 1 && INLINE.test(node.tagName))) {
      if (node.nodeType === 3 && !clean(node.textContent) && !para) return;
      if (!para) para = document.createElement('p');
      para.append(node.cloneNode(true));
      return;
    }
    if (node.nodeType !== 1) return; // comments
    flush();
    if (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(node.tagName)) return;
    if (!clean(node.textContent) && !node.querySelector('img')) return;
    out.push(node.cloneNode(true));
  });
  flush();
  return out;
}

export default function parse(element, { document }) {
  const root = element.querySelector('.author_description_inner') || element;

  // photo
  let photo = '';
  const srcImg = root.querySelector('.image img, img.avatar, img');
  const url = srcImg ? imageSrc(srcImg) : '';
  if (url) {
    photo = document.createElement('img');
    photo.src = url;
    photo.alt = srcImg.getAttribute('alt') || '';
  }

  // name heading
  const content = [];
  const nameEl = root.querySelector('.author_name .fu, .author_name, .fu');
  let name = clean(nameEl && nameEl.textContent);
  if (name) {
    if (!/^about\s/i.test(name)) name = `About ${name}`;
    const h = document.createElement('h3');
    h.textContent = name;
    content.push(h);
    if (photo && !photo.alt) photo.alt = name.replace(/^about\s+/i, '');
  }

  // bio
  const textEl = root.querySelector('.author_text') || root.querySelector('.author_text_holder');
  content.push(...bioNodes(textEl, document));

  if (!photo && !content.length) return;
  const cells = [[photo, content.length ? content : '']];
  const block = WebImporter.Blocks.createBlock(document, { name: 'author-bio', cells });
  element.replaceWith(block);
}
