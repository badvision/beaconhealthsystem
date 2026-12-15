/*
 * Article list: query-index driven news listing with pagination.
 *
 * Wire Blocks (registers as `article-list-<n>`):
 *   input  `filterState` {q, facets: {category, tag, author}, page}  from news-filter-<n>;
 *          once it arrives the list follows it (URL params are then the filter's job)
 *   output `pageChange` {page}  the visitor paged; wire it back to the filter so `page`
 *          is URL-synced. Without that wire, paging keeps its own ?page= links.
 * Binding/authored config `category` / `tag` / `author` are locked pre-filters (merged
 * into every filterState); news-filter reads them to hide those filters.
 * Without wiring (authored strips such as "Recent news and inspiring stories", archive
 * pages) the block works as before: config first, URL params ?category ?tag ?author ?q
 * ?page override.
 */
import { createOptimizedPicture } from '../../scripts/aem.js';
import {
  indexSources, queryIndexWithFallback, splitList, readKeyValueRows,
} from '../../scripts/query-index.js';
import { wiringHandle } from '../../scripts/wiring.js';
import {
  NEWS_DEFAULTS, NEWS_LOCK_KEYS, toArticle, slug, filterArticles, rankedArticles,
} from '../../scripts/news.js';
import { pageOf, withLocked, normalizeState } from '../../scripts/filter-state.js';

export const wiringPorts = { inputs: ['filterState'], outputs: ['pageChange'] };

const DEFAULTS = {
  ...NEWS_DEFAULTS,
  'page-size': 12,
};

const OPTION_PAGE_SIZE = {
  tabs: 4,
  'featured-sidebar': 11,
};

/** Reads the active filters: block config first, URL params override. */
function readFilters(config) {
  const params = new URLSearchParams(window.location.search);
  const fromParam = (name) => params.get(name) || '';
  return {
    category: fromParam('category') || config.category || '',
    tag: fromParam('tag') || config.tag || '',
    author: fromParam('author') || config.author || '',
    q: fromParam('q') || '',
    page: Math.max(1, parseInt(fromParam('page'), 10) || 1),
  };
}

function formatDate(date) {
  if (!date) return '';
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: '2-digit' });
}

function buildPicture(src, alt, eager) {
  if (!src) return null;
  const url = new URL(src, window.location.href);
  if (url.origin === window.location.origin && !/\.svg$/i.test(url.pathname)) {
    return createOptimizedPicture(url.href, alt, eager, [{ width: '750' }]);
  }
  const picture = document.createElement('picture');
  const img = document.createElement('img');
  img.src = url.href;
  img.alt = alt;
  img.loading = eager ? 'eager' : 'lazy';
  picture.append(img);
  return picture;
}

function buildCard(article, { showExcerpt, showAuthor, dateBadge }) {
  const li = document.createElement('li');
  li.className = 'article-list-item';

  const media = document.createElement('a');
  media.className = 'article-list-item-image';
  media.href = article.path;
  media.tabIndex = -1;
  media.setAttribute('aria-hidden', 'true');
  const pic = buildPicture(article.image, '', false);
  if (pic) media.append(pic);
  else media.classList.add('article-list-item-image-empty');

  if (dateBadge && article.date) {
    const badge = document.createElement('span');
    badge.className = 'article-list-item-badge';
    const day = document.createElement('span');
    day.className = 'article-list-item-badge-day';
    day.textContent = `${article.date.getDate()}`.padStart(2, '0');
    const month = document.createElement('span');
    month.className = 'article-list-item-badge-month';
    month.textContent = article.date.toLocaleDateString('en-US', { month: 'short' });
    badge.append(day, month);
    media.append(badge);
  }
  li.append(media);

  const body = document.createElement('div');
  body.className = 'article-list-item-body';
  const title = document.createElement('h3');
  title.className = 'article-list-item-title';
  const link = document.createElement('a');
  link.href = article.path;
  link.textContent = article.title;
  title.append(link);
  body.append(title);

  if (showExcerpt && article.description) {
    const p = document.createElement('p');
    p.className = 'article-list-item-excerpt';
    p.textContent = article.description;
    body.append(p);
  }

  const metaParts = [];
  if (article.date && !dateBadge) {
    const time = document.createElement('time');
    time.dateTime = article.date.toISOString();
    time.textContent = formatDate(article.date);
    metaParts.push(time);
  }
  if (showAuthor && article.author) {
    const author = document.createElement('span');
    author.className = 'article-list-item-author';
    author.textContent = article.author;
    metaParts.push(author);
  }
  if (metaParts.length) {
    const meta = document.createElement('p');
    meta.className = 'article-list-item-meta';
    meta.append(...metaParts);
    body.append(meta);
  }
  li.append(body);
  return li;
}

function pageHref(page) {
  const url = new URL(window.location.href);
  if (page > 1) url.searchParams.set('page', page);
  else url.searchParams.delete('page');
  return `${url.pathname}${url.search}`;
}

function buildPagination(current, totalPages) {
  const nav = document.createElement('nav');
  nav.className = 'article-list-pagination';
  nav.setAttribute('aria-label', 'Pagination');
  if (totalPages <= 1) return nav;
  const ul = document.createElement('ul');

  const addItem = (label, page, opts = {}) => {
    const {
      current: isCurrent, disabled, cls, aria,
    } = opts;
    const li = document.createElement('li');
    if (cls) li.className = cls;
    if (disabled) {
      const span = document.createElement('span');
      span.className = 'article-list-pagination-disabled';
      span.setAttribute('aria-hidden', 'true');
      span.textContent = label;
      li.append(span);
    } else {
      const a = document.createElement('a');
      a.href = pageHref(page);
      a.dataset.page = page;
      a.textContent = label;
      if (aria) a.setAttribute('aria-label', aria);
      if (isCurrent) a.setAttribute('aria-current', 'page');
      li.append(a);
    }
    ul.append(li);
  };

  addItem('‹', current - 1, { disabled: current <= 1, cls: 'article-list-pagination-prev', aria: 'Previous page' });
  const windowSize = 2;
  const start = Math.max(1, current - windowSize);
  const end = Math.min(totalPages, current + windowSize);
  if (start > 1) addItem('1', 1, { aria: 'Page 1' });
  if (start > 2) {
    const li = document.createElement('li');
    li.className = 'article-list-pagination-gap';
    li.textContent = '…';
    ul.append(li);
  }
  for (let p = start; p <= end; p += 1) {
    addItem(`${p}`, p, { current: p === current, aria: `Page ${p}` });
  }
  if (end < totalPages - 1) {
    const li = document.createElement('li');
    li.className = 'article-list-pagination-gap';
    li.textContent = '…';
    ul.append(li);
  }
  if (end < totalPages) addItem(`${totalPages}`, totalPages, { aria: `Page ${totalPages}` });
  addItem('›', current + 1, { disabled: current >= totalPages, cls: 'article-list-pagination-next', aria: 'Next page' });
  addItem('»', totalPages, { disabled: current >= totalPages, cls: 'article-list-pagination-last', aria: 'Last page' });
  nav.append(ul);
  return nav;
}

function buildTabs(categories, activeCategory) {
  const nav = document.createElement('div');
  nav.className = 'article-list-tabs';
  nav.setAttribute('role', 'tablist');
  nav.setAttribute('aria-label', 'Filter by category');
  const all = [{ label: 'All', value: '' }, ...categories.map((c) => ({ label: c, value: c }))];
  all.forEach(({ label, value }) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('role', 'tab');
    btn.dataset.category = value;
    btn.textContent = label;
    btn.setAttribute('aria-selected', slug(value) === slug(activeCategory) ? 'true' : 'false');
    nav.append(btn);
  });
  return nav;
}

function emptyState(message) {
  const p = document.createElement('p');
  p.className = 'article-list-empty';
  p.textContent = message;
  return p;
}

/** Sorts authored (non-config) rows into intro content, sidebar content and footer links. */
function collectAuthored(rows) {
  const intro = [];
  const footer = [];
  rows.forEach((row) => {
    const cells = [...row.children].filter((c) => c.textContent.trim() || c.querySelector('picture'));
    const content = document.createElement('div');
    cells.forEach((c) => content.append(...c.childNodes));
    if (!content.textContent.trim() && !content.querySelector('picture')) return;
    const links = content.querySelectorAll('a[href]');
    const onlyLink = links.length === 1
      && links[0].textContent.trim() === content.textContent.trim();
    (onlyLink ? footer : intro).push(content);
  });
  return { intro, footer };
}

/**
 * Moves the content of the first authored section of `<main>` styled `style` into a holder
 * and removes that section (featured-sidebar `sidebar` config). Null when there is none.
 */
function takeSidebarSection(block, style) {
  const main = block.closest('main');
  const cls = `${style}`.trim().toLowerCase().replace(/[^0-9a-z]+/g, '-').replace(/^-+|-+$/g, '');
  if (!main || !cls) return null;
  const section = [...main.querySelectorAll(':scope > .section')]
    .find((s) => s.classList.contains(cls) && !s.hasAttribute('data-wiring-section') && !s.contains(block));
  if (!section) return null;
  const holder = document.createElement('div');
  section.querySelectorAll(':scope > .default-content-wrapper').forEach((w) => holder.append(...w.childNodes));
  section.remove();
  return holder.textContent.trim() ? holder : null;
}

export default async function decorate(block) {
  const wire = wiringHandle(block, 'article-list', wiringPorts);
  const bus = window.hlx && window.hlx.blockBus;
  const { config, rest } = readKeyValueRows(block);
  const here = window.location.pathname;
  const { intro, footer } = collectAuthored(rest);
  // binding rows have no content rows: `heading` (and `heading-level`, default 3) adds the
  // intro heading, `more-link` + `more-label` the footer link
  if (config.heading && !intro.length) {
    const level = Math.min(6, Math.max(2, parseInt(config['heading-level'], 10) || 3));
    const h = document.createElement(`h${level}`);
    h.textContent = config.heading;
    const holder = document.createElement('div');
    holder.append(h);
    intro.push(holder);
  }
  if (config['more-link'] && !footer.length) {
    const a = document.createElement('a');
    a.href = config['more-link'];
    a.textContent = config['more-label'] || 'View all';
    const holder = document.createElement('div');
    holder.append(a);
    footer.push(holder);
  }
  const has = (cls) => block.classList.contains(cls);
  // featured-sidebar from a binding row: `sidebar` names the authored section (by its style)
  // whose content becomes the sidebar, e.g. /news "Media Resources" (style news-sidebar)
  if (has('featured-sidebar') && config.sidebar && !intro.length) {
    const holder = takeSidebarSection(block, config.sidebar);
    if (holder) intro.push(holder);
  }

  const optionSize = Object.keys(OPTION_PAGE_SIZE).find((cls) => has(cls));
  const pageSize = parseInt(config['page-size'] || config.limit, 10)
    || OPTION_PAGE_SIZE[optionSize] || DEFAULTS['page-size'];
  const paginate = !/^(no|off|false)$/i.test(config.pagination || '') && !has('tabs');
  // read by the wiring dedupe rule (scripts/wiring.js): a paged list covers news-filter too
  block.dataset.shape = paginate ? 'list' : 'strip';
  const cardOpts = {
    showExcerpt: has('date-badge-excerpt') || has('featured-sidebar') || /^(yes|on|true)$/i.test(config.excerpt || ''),
    showAuthor: has('featured-sidebar') || /^(yes|on|true)$/i.test(config['show-author'] || ''),
    dateBadge: has('date-badge-excerpt'),
  };

  block.replaceChildren();
  const layout = document.createElement('div');
  layout.className = 'article-list-layout';
  const main = document.createElement('div');
  main.className = 'article-list-main';
  layout.append(main);

  if (intro.length) {
    if (has('featured-sidebar')) {
      const aside = document.createElement('aside');
      aside.className = 'article-list-sidebar';
      aside.append(...intro);
      layout.append(aside);
    } else {
      const head = document.createElement('div');
      head.className = 'article-list-intro';
      head.append(...intro);
      block.append(head);
    }
  }
  block.append(layout);
  if (footer.length) {
    const foot = document.createElement('div');
    foot.className = 'article-list-footer';
    foot.append(...footer);
    main.append(foot);
  }

  const results = document.createElement('div');
  results.className = 'article-list-results';
  results.setAttribute('aria-live', 'polite');
  main.prepend(results);

  let articles;
  try {
    const { rows } = await queryIndexWithFallback(indexSources({
      source: config.index || config.source,
      fallback: config.fallback,
      defaultSource: DEFAULTS.index,
      defaultFallback: DEFAULTS.fallback,
    }), { sheet: config.sheet });
    articles = rows.map(toArticle);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('article-list: index unavailable', e);
    results.append(emptyState(config['error-text'] || 'News articles are unavailable right now. Please try again later.'));
    return;
  }

  const state = readFilters(config);
  let tabs;
  if (has('tabs')) {
    const tabCats = config.tabs
      ? splitList(config.tabs)
      : [...new Set(filterArticles(articles, { ...state, category: '' }, config, here).flatMap((a) => a.categories))].slice(0, 6);
    if (tabCats.length) {
      tabs = buildTabs(tabCats, state.category);
      main.prepend(tabs);
    }
  }

  let renderSeq = 0;
  const render = async () => {
    renderSeq += 1;
    const seq = renderSeq;
    let list = filterArticles(articles, state, config, here);
    if (state.q) {
      // fuzzy relevance ranking (scripts/fuzzy-search); falls back to the
      // substring list above when the query is empty or the engine is unavailable
      const ranked = await rankedArticles(articles, state, config, here);
      if (seq !== renderSeq) return; // a newer render superseded this one
      if (ranked) list = ranked;
    }
    const totalPages = paginate ? Math.max(1, Math.ceil(list.length / pageSize)) : 1;
    state.page = Math.min(state.page, totalPages);
    const start = paginate ? (state.page - 1) * pageSize : 0;
    const pageItems = list.slice(start, start + pageSize);

    results.replaceChildren();
    if (!pageItems.length) {
      results.append(emptyState(config['empty-text'] || 'No articles found.'));
    } else {
      const items = [...pageItems];
      if (has('featured-sidebar') && state.page === 1) {
        const featured = document.createElement('ul');
        featured.className = 'article-list-featured';
        featured.append(buildCard(items.shift(), { ...cardOpts, showExcerpt: false }));
        results.append(featured);
      }
      const ul = document.createElement('ul');
      ul.className = 'article-list-items';
      items.forEach((a) => ul.append(buildCard(a, cardOpts)));
      results.append(ul);
    }
    if (paginate) results.append(buildPagination(state.page, totalPages));
    if (tabs) {
      tabs.querySelectorAll('button').forEach((b) => {
        b.setAttribute('aria-selected', slug(b.dataset.category) === slug(state.category) ? 'true' : 'false');
      });
    }
  };

  let wired = false; // true once a filterState arrived (news-filter owns the URL then)
  results.addEventListener('click', (e) => {
    const a = e.target.closest('.article-list-pagination a[data-page]');
    if (!a) return;
    e.preventDefault();
    state.page = parseInt(a.dataset.page, 10) || 1;
    if (wired && bus && wire.wiresFrom('pageChange').length) {
      wire.emit('pageChange', { page: state.page > 1 ? state.page : '' });
    } else {
      window.history.pushState({}, '', a.getAttribute('href'));
    }
    render();
    block.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  if (tabs) {
    tabs.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-category]');
      if (!btn) return;
      state.category = btn.dataset.category;
      state.page = 1;
      render();
    });
  }

  window.addEventListener('popstate', () => {
    if (wired) return;
    Object.assign(state, readFilters(config));
    render();
  });

  render();

  if (bus) {
    const locked = Object.fromEntries(NEWS_LOCK_KEYS
      .filter((k) => config[k]).map((k) => [k, config[k]]));
    wire.on('filterState', (value) => {
      wired = true;
      const next = withLocked(normalizeState(value || {}), locked);
      Object.assign(state, {
        q: next.q,
        category: next.facets.category || [],
        tag: next.facets.tag || [],
        author: next.facets.author || [],
        page: pageOf(next),
      });
      render();
    });
  }
}
