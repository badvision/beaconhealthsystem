/* eslint-disable */
/* global WebImporter */

/**
 * article-list parser (query-driven config block).
 * The article-list block is query-index driven (blocks/article-list README), so the parser
 * emits configuration rows (Path, Page Size, Pagination, Category/Tag when obvious) plus
 * authored intro/sidebar rows — NOT the individual posts rendered by WordPress.
 *
 * Source shapes:
 *  - Recent-stories strip: div.inspiring-stories-container > div.inspiring-stories (slick;
 *    heading h3 "Recent news and inspiring stories" is the preceding sibling)
 *  - Qode latest posts: div.latest_post_holder (boxes / columns)
 *  - Qode blog carousel: div.qode-blog-carousel-titled > div.qode-bct-posts-holder
 *  - News landing: row with div.latest_post_two_holder + right column widgets
 *    -> 'article-list (featured-sidebar)'
 * Elements matched by the catalog that hold no post list (e.g. an image gallery or a
 * text/image row) are left untouched so their content stays default content.
 */

import { wiringSlot, SIDEBAR_ATTR } from '../wiring/slot.js';

const POST_LIST = [
  '.inspiring-stories',
  '.latest_post_two_holder',
  '.latest_post_holder',
  '.qode-bct-posts-holder',
  '.blog_holder',
].join(', ');

const POST_ITEM = [
  '.story',
  '.latest_post_two_holder li',
  '.latest_post_holder li',
  '.latest_post_holder .latest_post',
  '.qode-bct-post',
  '.blog_holder article',
].join(', ');

function row(document, key, value) {
  return [key, value];
}

function heading(document, text, tag = 'h2') {
  const h = document.createElement(tag);
  h.textContent = text.replace(/\s+/g, ' ').trim();
  return h;
}

/** Unique, non-cloned post links inside the list. */
function postPaths(list) {
  const items = [...list.querySelectorAll(POST_ITEM)]
    .filter((i) => !i.closest('.slick-cloned, .cloned'));
  const paths = new Set();
  items.forEach((i) => {
    const a = i.querySelector('a[href*="/news/"], a[href]');
    if (a) paths.add(a.getAttribute('href'));
  });
  if (!paths.size) {
    [...list.querySelectorAll('a[href*="/news/"]')]
      .filter((a) => !a.closest('.slick-cloned, .cloned'))
      .forEach((a) => paths.add(a.getAttribute('href')));
  }
  return { items, paths: [...paths] };
}

/** Common WP category-* / tag-* class across all posts, when every post shares it. */
function commonTaxonomy(items, prefix) {
  if (!items.length) return '';
  let shared = null;
  items.forEach((i) => {
    const el = i.matches(`[class*="${prefix}-"]`) ? i : i.querySelector(`[class*="${prefix}-"]`);
    const set = new Set(el ? [...el.classList].filter((c) => c.startsWith(`${prefix}-`)).map((c) => c.slice(prefix.length + 1)) : []);
    shared = shared === null ? set : new Set([...shared].filter((c) => set.has(c)));
  });
  const values = shared ? [...shared].filter((v) => v && v !== 'uncategorized') : [];
  return values.length === 1 ? values[0] : '';
}

function pathPrefix(paths) {
  if (paths.length && paths.every((p) => /\/news\//.test(p))) return '/news/';
  return '/news/';
}

/** Heading that introduces the list (sibling h-tag or Qode carousel title). */
function introHeading(document, element, list) {
  const container = element.closest('.inspiring-stories-container, .qode-blog-carousel-titled');
  let h = null;
  if (container) {
    h = container.querySelector(':scope > h1, :scope > h2, :scope > h3, :scope > h4, .qode-bct-title, .qode-bct-title-holder h1, .qode-bct-title-holder h2, .qode-bct-title-holder h3, .qode-bct-title-holder h4');
  }
  if (!h) {
    const prev = (element === list ? element : list).previousElementSibling;
    if (prev && /^H[1-6]$/.test(prev.tagName)) h = prev;
  }
  if (!h || !h.textContent.trim()) return null;
  const out = heading(document, h.textContent, /^H[1-6]$/.test(h.tagName) ? h.tagName.toLowerCase() : 'h2');
  // the heading moves into the block
  if (!element.contains(h)) h.remove();
  return out;
}

/** Static sidebar content for the news landing: headings and non-post content only. */
function sidebarContent(document, element) {
  const col = element.querySelector('.vc_col-sm-2\\/5, .vc_col-sm-4, .vc_col-sm-3');
  if (!col) return null;
  const nodes = [];
  col.querySelectorAll('h1, h2, h3, h4, p, ul, ol, a.button').forEach((n) => {
    if (n.closest('.news-right-column-widget, .widget .post')) return;
    if (!n.textContent.trim()) return;
    if (nodes.some((x) => x.contains && x.contains(n))) return;
    // a heading that only titles a dynamic post widget has nothing static to show
    if (/^H[1-6]$/.test(n.tagName)) {
      const wrap = n.closest('.wpb_content_element') || n.parentElement;
      const onlyHeading = wrap && wrap.textContent.trim() === n.textContent.trim();
      const next = wrap && wrap.nextElementSibling;
      if (onlyHeading && next && next.querySelector('.news-right-column-widget')) return;
    }
    nodes.push(n);
  });
  return nodes.length ? nodes : null;
}

export default function parse(element, { document }) {
  // numbered paging under a Qode blog listing (/news-archive/: div.pagination after
  // div.blog_holder) is rendered by the article-list block itself (Pagination on): the catalog
  // piece is absorbed, whichever of the two is parsed first
  if (element.matches('.pagination') && !element.querySelector(POST_LIST)) {
    const sib = element.parentElement && element.parentElement.querySelector(':scope > .blog_holder');
    if (sib || element.closest('.blog_holder')) element.remove();
    return;
  }
  let list = element.matches(POST_LIST) ? element : element.querySelector(POST_LIST);
  if (!list) {
    // not a post listing (catalog mis-match): leave as default content
    return;
  }

  const isLanding = !!element.querySelector('.latest_post_two_holder')
    && !!element.querySelector('.news-right-column-widget, .vc_col-sm-2\\/5');
  // Qode masonry blog with the date badge on the image + excerpt (/news-archive/)
  const dateBadge = !isLanding && !!(element.matches('.blog_masonry_date_in_image') || element.querySelector('.blog_masonry_date_in_image'));
  let name = 'article-list';
  if (isLanding) name = 'article-list (featured-sidebar)';
  else if (dateBadge) name = 'article-list (date-badge-excerpt)';
  const paging = [...(element.parentElement ? element.parentElement.querySelectorAll(':scope > .pagination') : []),
    ...element.querySelectorAll('.pagination')];

  // gather all post lists in the element (news landing has two holders)
  const lists = element.matches(POST_LIST) ? [element] : [...element.querySelectorAll(POST_LIST)]
    .filter((l, i, arr) => !arr.some((o) => o !== l && o.contains(l)));
  const allItems = [];
  const allPaths = [];
  lists.forEach((l) => {
    const { items, paths } = postPaths(l);
    allItems.push(...items);
    paths.forEach((p) => { if (!allPaths.includes(p)) allPaths.push(p); });
  });

  // Wire Blocks Phase C: the list (and on paged listings the news-filter) is created from the
  // wiring sheet; the slot carries the config. The intro heading becomes the `heading` value.
  const intro = introHeading(document, element, list);
  const config = { heading: intro ? intro.textContent : '' };
  if (intro && intro.tagName !== 'H3') config.headingLevel = intro.tagName.slice(1);
  config.path = pathPrefix(allPaths);
  // a paged listing (/news-archive/: 178 pages ~ every post) is not filtered by a taxonomy the
  // first page's posts happen to share (all 10 are 'spotlight', half of all posts are)
  config.category = paging.length ? '' : commonTaxonomy(allItems, 'category');
  config.tag = paging.length ? '' : commonTaxonomy(allItems, 'tag');

  const blocks = [];
  let side = null;
  if (isLanding) {
    config.pageSize = '11';
    config.showAuthor = 'yes';
    const nodes = sidebarContent(document, element);
    if (nodes) {
      // static sidebar ("Media Resources") stays authored, in its own section styled
      // news-sidebar (beacon-wiring); the list takes it into its sidebar (config `sidebar`)
      side = document.createElement('div');
      side.setAttribute(SIDEBAR_ATTR, 'news-sidebar');
      side.append(...nodes);
      config.sidebar = 'news-sidebar';
    }
    blocks.push({ name: 'news-filter', config: { facets: 'category,tag,author' } });
    blocks.push({ name: 'article-list', classes: 'featured-sidebar', config });
  } else {
    const count = allPaths.length || allItems.length;
    if (count) config.pageSize = String(count);
    if (dateBadge) config.excerpt = 'yes';
    if (!paging.length) config.pagination = 'off';
    else blocks.push({ name: 'news-filter', config: { facets: 'category,tag,author' } });
    blocks.push({ name: 'article-list', classes: dateBadge ? 'date-badge-excerpt' : '', config });
  }
  paging.forEach((pg) => pg.remove());

  const slot = wiringSlot(document, blocks);
  if (side) element.replaceWith(slot, side);
  else element.replaceWith(slot);
}
