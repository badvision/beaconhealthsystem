/* eslint-disable */
/* global WebImporter */

/**
 * article-header parser.
 * Source: WordPress (Bridge theme) news post header inside div.post_text_inner:
 *   h1.entry_title + div.post_info (span.post_author > a.post_author_link, span.entry_date.published).
 * The element is normally the title (shared instance `h1.entry_title`). If a container around the
 * post is passed instead (#post-N, div.post_content_holder, ...), the post's own title is looked
 * up inside it. Either way the block is built from the title + date line (+ byline when shown)
 * and replaces only those two elements, so the rest of a container stays in place as body content.
 *
 * Cells (blocks/article-header README): one row, one cell: title heading, "Published <date>"
 * line, "By <author>" line. The author links to the news listing filtered by author (author
 * archives are not migrated; article-list reads ?author=).
 */

function clean(t) {
  return (t || '').replace(/[\s ]+/g, ' ').trim();
}

const TITLE_SEL = 'h1.entry_title, h1.entry-title, h2.entry_title, h2.entry-title';

function findTitle(element) {
  if (element.matches(TITLE_SEL)) return element;
  return element.querySelector(TITLE_SEL)
    || (element.closest('article.post') || element.ownerDocument).querySelector(`article.post ${TITLE_SEL.split(', ').join(', article.post ')}`);
}

/** The date/byline line: the title's next non-empty sibling .post_info, else the first one in the post text. */
function findInfo(title) {
  let sib = title.nextElementSibling;
  while (sib && !sib.matches('.post_info, .post-info') && !clean(sib.textContent) && !sib.querySelector('img, iframe, video')) {
    sib = sib.nextElementSibling;
  }
  if (sib && sib.matches('.post_info, .post-info')) return sib;
  const holder = title.closest('.post_text_inner, .post_text, article') || title.parentElement;
  return holder ? holder.querySelector('.post_info, .post-info') : null;
}

export default function parse(element, { document }) {
  const title = findTitle(element);
  if (!title || !clean(title.textContent)) return;
  const info = findInfo(title);

  const cell = [];
  const h1 = document.createElement('h1');
  h1.textContent = clean(title.textContent);
  cell.push(h1);

  if (info) {
    const dateEl = info.querySelector('.entry_date.published, .entry_date, .date, time');
    const dateText = clean(dateEl && dateEl.textContent);
    if (dateText) {
      const p = document.createElement('p');
      p.textContent = /^published\b/i.test(dateText) ? dateText : `Published ${dateText}`;
      cell.push(p);
    }
    const authorLink = info.querySelector('.post_author_link, a[itemprop="author"], .post_author a');
    const authorSpan = info.querySelector('.post_author');
    const authorName = clean(authorLink ? authorLink.textContent : authorSpan && authorSpan.textContent)
      .replace(/^by\s+/i, '');
    if (authorName) {
      const p = document.createElement('p');
      p.append('By ');
      const a = document.createElement('a');
      a.href = `/news/?author=${encodeURIComponent(authorName)}`;
      a.textContent = authorName;
      p.append(a);
      cell.push(p);
    }
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'article-header', cells: [[cell]] });
  title.before(block);
  title.remove();
  if (info) info.remove();
}
