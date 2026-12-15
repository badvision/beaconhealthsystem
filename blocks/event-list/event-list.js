/*
 * Event list: native, dependency-free list of events from a query index or sheet.
 *
 * Two shapes:
 *  - List (Wire Blocks; created from a /config/wiring.json binding, or Toolbar: off):
 *    paging bar, month-grouped list and empty state. Filters come in over the bus:
 *      input  `filterState` {q, facets:{category,venue,city,day,time}, past, from, to, page}
 *             (from event-filter-<n>)
 *      output `pageChange` {page}  the visitor paged (wire it back to the filter so `page`
 *             is URL-synced)
 *    Binding config `venue` / `organizer` / `series` / `category` / `city` are locked
 *    pre-filters (venue, organizer and series pages: `venue: {meta:venue}`); event-filter
 *    reads them from this block's binding to hide those filters.
 *  - Combined (DEPRECATED, authored block table without wiring): the original toolbar,
 *    keyword search, filters and subscribe links inside the list, URL params
 *    ?q ?category ?venue ?city ?past. Kept so authored pages render until they are
 *    re-imported with event-filter + event-list bindings.
 *  - related-cards option: a few upcoming events as cards (no toolbar, no ports used).
 */
import { createOptimizedPicture } from '../../scripts/aem.js';
import { indexSources, queryIndexWithFallback } from '../../scripts/query-index.js';
import { wiringHandle } from '../../scripts/wiring.js';
import {
  DEFAULT_EVENT_SOURCE, DEFAULT_EVENT_FALLBACK, EVENT_LOCK_KEYS, normaliseEvent, zoned, sameDay,
  formatRange,
  fmtDate, fmtMonth, fmtWeekday, fmtBadgeMonth, filterOptions, selectEvents, rankedEvents,
} from '../../scripts/events.js';
import { pageOf, withLocked, normalizeState } from '../../scripts/filter-state.js';

export const wiringPorts = { inputs: ['filterState'], outputs: ['pageChange'] };

const DEFAULT_SOURCE = DEFAULT_EVENT_SOURCE;

/* config row keys (first cell, normalised) -> config name */
const CONFIG_KEYS = {
  source: 'source',
  index: 'source',
  'query-index': 'source',
  data: 'source',
  sheet: 'sheet',
  fallback: 'fallback',
  'fallback-sheet': 'fallback',
  limit: 'limit',
  'page-size': 'limit',
  count: 'limit',
  category: 'category',
  categories: 'category',
  venue: 'venue',
  location: 'venue',
  organizer: 'organizer',
  organiser: 'organizer',
  series: 'series',
  'event-series': 'series',
  city: 'city',
  subscribe: 'subscribe',
  'add-to-calendar': 'subscribe',
  calendar: 'subscribe',
  empty: 'empty',
  'no-results': 'empty',
  'empty-message': 'empty',
  'more-link': 'more',
  more: 'more',
  'view-all': 'more',
  toolbar: 'toolbar',
};

const SUBSCRIBE_RE = /\.ics(\?|$)|^webcal:|calendar\.google\.com|outlook\.(live|office)\.com|subscribe|add to calendar|export/i;

function toKey(text) {
  return text.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function buildImage(src, alt) {
  if (!src) return null;
  let url;
  try {
    url = new URL(src, window.location.href);
  } catch (e) {
    return null;
  }
  if (url.origin === window.location.origin && !/\.svg$/i.test(url.pathname)) {
    return createOptimizedPicture(url.href, alt, false, [{ width: '750' }]);
  }
  const img = document.createElement('img');
  img.src = url.href;
  img.alt = alt;
  img.loading = 'lazy';
  return img;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Splits authored rows into config, subscribe links and free intro content. */
function readAuthoring(block) {
  const config = {};
  const subscribeLinks = [];
  const intro = el('div', 'event-list-intro');

  [...block.children].forEach((row) => {
    const cells = [...row.children];
    const key = cells.length >= 2 ? CONFIG_KEYS[toKey(cells[0].textContent)] : null;
    if (key && !cells[0].querySelector('a, picture, img')) {
      const value = cells[1];
      if (key === 'subscribe') {
        subscribeLinks.push(...value.querySelectorAll('a[href]'));
      } else if (key === 'empty') {
        config.empty = [...value.childNodes];
      } else if (key === 'more') {
        config.more = value.querySelector('a[href]');
      } else {
        const link = value.querySelector('a[href]');
        config[key] = link && key === 'source' ? link.getAttribute('href') : value.textContent.trim();
      }
      return;
    }
    cells.forEach((cell) => {
      // subscribe / add-to-calendar links authored as plain content
      cell.querySelectorAll('a[href]').forEach((a) => {
        if (SUBSCRIBE_RE.test(a.getAttribute('href')) || SUBSCRIBE_RE.test(a.textContent)) {
          subscribeLinks.push(a);
          const container = a.closest('p, li');
          a.remove();
          if (container && !container.textContent.trim() && !container.querySelector('a, img')) container.remove();
        }
      });
      // a source index linked directly in content
      const indexLink = [...cell.querySelectorAll('a[href]')].find((a) => /\.json(\?|$)/.test(a.getAttribute('href')));
      if (indexLink && !config.source) {
        config.source = indexLink.getAttribute('href');
        const container = indexLink.closest('p, li');
        indexLink.remove();
        if (container && !container.textContent.trim()) container.remove();
      }
      if (cell.textContent.trim() || cell.querySelector('picture, img')) intro.append(...cell.childNodes);
    });
  });

  return { config, subscribeLinks, intro };
}

function buildSubscribe(links) {
  if (!links.length) return null;
  const wrap = el('div', 'event-list-subscribe');
  if (links.length === 1) {
    const a = links[0];
    a.classList.add('button', 'secondary');
    if (!a.textContent.trim()) a.textContent = 'Subscribe to calendar';
    wrap.append(a);
    return wrap;
  }
  const details = el('details');
  const summary = el('summary', 'button secondary', 'Subscribe to calendar');
  const ul = el('ul');
  links.forEach((a) => {
    a.classList.remove('button', 'primary', 'secondary');
    const li = el('li');
    li.append(a);
    ul.append(li);
  });
  details.append(summary, ul);
  wrap.append(details);
  // close on outside click
  document.addEventListener('click', (e) => {
    if (details.open && !details.contains(e.target)) details.open = false;
  });
  return wrap;
}

function buildCard(ev, { cards }) {
  const li = el('li', 'event-list-item');
  const href = ev.path || null;

  if (cards) {
    const media = el('div', 'event-list-item-image');
    const img = buildImage(ev.image, ev.title);
    if (img) media.append(img);
    else media.classList.add('event-list-item-image-placeholder');
    li.append(media);
  } else if (ev.start) {
    const badge = el('div', 'event-list-item-badge');
    badge.setAttribute('aria-hidden', 'true');
    badge.append(
      el('span', 'event-list-item-badge-weekday', fmtWeekday.format(ev.start).slice(0, 3)),
      el('span', 'event-list-item-badge-day', `${zoned(ev.start).day}`),
      el('span', 'event-list-item-badge-month', fmtBadgeMonth.format(ev.start)),
    );
    li.append(badge);
  }

  const body = el('div', 'event-list-item-body');
  if (!cards && ev.start) {
    const time = el('time', 'event-list-item-date', formatRange(ev));
    time.dateTime = ev.start.toISOString();
    body.append(time);
  }
  const title = el('h3', 'event-list-item-title');
  if (href) {
    const a = el('a', '', ev.title || href);
    a.href = href;
    title.append(a);
  } else {
    title.textContent = ev.title;
  }
  body.append(title);
  if (cards && ev.start) {
    const time = el('time', 'event-list-item-date', formatRange(ev));
    time.dateTime = ev.start.toISOString();
    body.append(time);
  }
  if (!cards && (ev.venue || ev.city)) {
    body.append(el('p', 'event-list-item-venue', [ev.venue, ev.city].filter(Boolean).join(', ')));
  }
  if (!cards && ev.description) body.append(el('p', 'event-list-item-description', ev.description));
  li.append(body);

  if (!cards && ev.image) {
    const media = el('div', 'event-list-item-image');
    const img = buildImage(ev.image, '');
    if (img) {
      media.append(img);
      li.append(media);
    }
  }
  return li;
}

function buildEmpty(config) {
  const empty = el('div', 'event-list-empty');
  empty.setAttribute('role', 'status');
  if (config.empty && config.empty.length) {
    empty.append(...config.empty.map((n) => n.cloneNode(true)));
  } else {
    empty.append(el('p', '', 'There were no results found.'));
  }
  return empty;
}

function buildSelect(name, label, values) {
  const wrap = el('div', 'event-list-filter');
  const id = `event-list-${name}-${Math.random().toString(36).slice(2, 8)}`;
  const lbl = el('label', '', label);
  lbl.htmlFor = id;
  const select = el('select');
  select.id = id;
  select.name = name;
  const all = el('option', '', `All ${label.toLowerCase()}`);
  all.value = '';
  select.append(all);
  values.forEach((v) => {
    const opt = el('option', '', v);
    opt.value = v;
    select.append(opt);
  });
  wrap.append(lbl, select);
  return { wrap, select };
}

/** Related events: a few upcoming events as cards, no toolbar. */
function renderCards(block, events, config, intro) {
  const limit = parseInt(config.limit, 10) || 3;
  const here = window.location.pathname.replace(/\/$/, '');
  const now = new Date();
  const cat = toKey(config.category || '');
  const list = events
    .filter((e) => e.end && e.end >= now && e.path.replace(/\/$/, '') !== here)
    .filter((e) => !cat || e.categories.some((c) => toKey(c) === cat))
    .sort((a, b) => a.start - b.start)
    .slice(0, limit);

  const children = [];
  if (intro.childNodes.length) children.push(intro);
  if (list.length) {
    const ul = el('ul', 'event-list-items');
    list.forEach((ev) => ul.append(buildCard(ev, { cards: true })));
    children.push(ul);
  } else {
    children.push(buildEmpty(config));
  }
  if (config.more) {
    const p = el('p', 'event-list-more');
    p.append(config.more);
    children.push(p);
  }
  block.replaceChildren(...children);
}

/** Full events list: toolbar, search, filters, subscribe, paged list, empty state. */
function renderList(block, events, config, intro, subscribe) {
  const pageSize = parseInt(config.limit, 10) || 10;
  const params = new URLSearchParams(window.location.search);
  const state = {
    past: params.get('past') === '1',
    page: 0,
    q: params.get('q') || '',
    category: params.get('category') || config.category || '',
    venue: params.get('venue') || config.venue || '',
    // organizer views (/organizer/*) pre-filter on the organizer name (index column 'organizer')
    organizer: config.organizer || '',
    // event series views (/series/*) pre-filter on the series title (index column 'series')
    series: config.series || '',
    city: params.get('city') || config.city || '',
    day: '',
    time: '',
  };

  const toolbar = el('div', 'event-list-toolbar');
  const nav = el('div', 'event-list-nav');
  const prevBtn = el('button', 'event-list-prev', '');
  prevBtn.type = 'button';
  prevBtn.setAttribute('aria-label', 'Previous events');
  const nextBtn = el('button', 'event-list-next', '');
  nextBtn.type = 'button';
  nextBtn.setAttribute('aria-label', 'Next events');
  const todayBtn = el('button', 'event-list-today', 'Today');
  todayBtn.type = 'button';
  const range = el('h2', 'event-list-range');
  range.setAttribute('aria-live', 'polite');
  nav.append(prevBtn, nextBtn, todayBtn, range);

  const modeBtn = el('button', 'event-list-mode', '');
  modeBtn.type = 'button';
  modeBtn.setAttribute('aria-pressed', 'false');

  const search = el('form', 'event-list-search');
  search.setAttribute('role', 'search');
  const searchId = `event-list-q-${Math.random().toString(36).slice(2, 8)}`;
  const searchLabel = el('label', 'event-list-search-label', 'Search for events');
  searchLabel.htmlFor = searchId;
  const input = el('input');
  input.type = 'search';
  input.id = searchId;
  input.name = 'q';
  input.placeholder = 'Search for events';
  input.value = state.q;
  const submit = el('button', 'button', 'Find Events');
  submit.type = 'submit';
  search.append(searchLabel, input, submit);

  toolbar.append(nav, modeBtn);
  if (subscribe) toolbar.append(subscribe);

  // filters built from data values; empty dimensions are omitted
  const filters = el('div', 'event-list-filters');
  const filterTitle = el('h2', 'event-list-filters-title', 'Filters');
  filters.append(filterTitle);
  const selects = {};
  const dims = filterOptions(events);
  dims.forEach(([name, label, values]) => {
    if (!values.length) return;
    const { wrap, select } = buildSelect(name, label, values);
    if (state[name] && !values.includes(state[name])) {
      const opt = el('option', '', state[name]);
      opt.value = state[name];
      select.append(opt);
    }
    select.value = state[name];
    selects[name] = select;
    filters.append(wrap);
  });

  const results = el('div', 'event-list-results');
  const main = el('div', 'event-list-main');
  main.append(search, results);
  const layout = el('div', 'event-list-layout');
  layout.append(main);
  if (Object.keys(selects).length) layout.append(filters);

  const syncUrl = () => {
    const url = new URL(window.location.href);
    ['q', 'category', 'venue', 'city'].forEach((k) => {
      if (state[k]) url.searchParams.set(k, state[k]);
      else url.searchParams.delete(k);
    });
    if (state.past) url.searchParams.set('past', '1');
    else url.searchParams.delete('past');
    window.history.replaceState(null, '', url);
  };

  // legacy flat state → shared filterState (scripts/events.js does the matching)
  const asFilterState = () => ({
    q: state.q,
    facets: Object.fromEntries(['category', 'venue', 'organizer', 'series', 'city', 'day', 'time']
      .map((k) => [k, state[k] ? [state[k]] : []])),
    past: state.past ? '1' : '',
  });

  let renderSeq = 0;
  const render = async () => {
    renderSeq += 1;
    const seq = renderSeq;
    let pool = selectEvents(events, asFilterState());
    if (state.q) {
      // fuzzy relevance ranking (scripts/fuzzy-search); falls back to the
      // chronological pool above when the query is empty or the engine is unavailable
      const ranked = await rankedEvents(events, asFilterState());
      if (seq !== renderSeq) return; // a newer render superseded this one
      if (ranked) pool = ranked;
    }
    const pages = Math.max(1, Math.ceil(pool.length / pageSize));
    state.page = Math.min(Math.max(state.page, 0), pages - 1);
    const slice = pool.slice(state.page * pageSize, (state.page + 1) * pageSize);

    prevBtn.disabled = state.page === 0;
    nextBtn.disabled = state.page >= pages - 1;
    todayBtn.disabled = !state.past && state.page === 0;
    modeBtn.textContent = state.past ? 'Upcoming events' : 'Past events';
    modeBtn.setAttribute('aria-pressed', state.past ? 'true' : 'false');

    if (slice.length) {
      if (state.q) {
        // ranked results are not chronological; the date-range label would mislead
        range.textContent = `${pool.length} ${pool.length === 1 ? 'result' : 'results'}`;
      } else {
        const first = slice[0].start;
        const last = slice[slice.length - 1].start;
        const [from, to] = state.past ? [last, first] : [first, last];
        const fromLabel = !state.past && state.page === 0 ? 'Now' : fmtDate.format(from);
        range.textContent = sameDay(from, to) && fromLabel !== 'Now' ? fromLabel : `${fromLabel} - ${fmtDate.format(to)}`;
      }
    } else {
      range.textContent = state.past ? 'Past events' : 'Upcoming events';
    }

    if (!slice.length) {
      results.replaceChildren(buildEmpty(config));
      return;
    }

    // group by month
    const frag = document.createDocumentFragment();
    let currentMonth = '';
    let ul;
    slice.forEach((ev) => {
      const month = fmtMonth.format(ev.start);
      if (month !== currentMonth) {
        currentMonth = month;
        frag.append(el('h3', 'event-list-month', month));
        ul = el('ul', 'event-list-items');
        frag.append(ul);
      }
      ul.append(buildCard(ev, { cards: false }));
    });
    results.replaceChildren(frag);
  };

  const update = (scroll) => {
    syncUrl();
    render();
    if (scroll) block.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  prevBtn.addEventListener('click', () => { state.page -= 1; update(true); });
  nextBtn.addEventListener('click', () => { state.page += 1; update(true); });
  todayBtn.addEventListener('click', () => { state.past = false; state.page = 0; update(false); });
  modeBtn.addEventListener('click', () => { state.past = !state.past; state.page = 0; update(false); });
  search.addEventListener('submit', (e) => {
    e.preventDefault();
    state.q = input.value.trim();
    state.page = 0;
    update(false);
  });
  input.addEventListener('search', () => {
    if (!input.value) { state.q = ''; state.page = 0; update(false); }
  });
  Object.entries(selects).forEach(([name, select]) => {
    select.addEventListener('change', () => {
      state[name] = select.value;
      state.page = 0;
      update(false);
    });
  });

  const children = [];
  if (intro.childNodes.length) children.push(intro);
  children.push(toolbar, layout);
  block.replaceChildren(...children);
  render();
}

/**
 * List shape (Wire Blocks): paging bar + month-grouped results + empty state; filters
 * arrive as `filterState` from event-filter. Binding pre-filters are locked.
 */
function renderListOnly(block, events, config, intro, wire) {
  const pageSize = parseInt(config.limit, 10) || 10;
  const locked = Object.fromEntries(EVENT_LOCK_KEYS
    .filter((k) => config[k]).map((k) => [k, config[k]]));
  let state = withLocked({}, locked);

  const nav = el('div', 'event-list-nav');
  const prevBtn = el('button', 'event-list-prev', '');
  prevBtn.type = 'button';
  prevBtn.setAttribute('aria-label', 'Previous events');
  const nextBtn = el('button', 'event-list-next', '');
  nextBtn.type = 'button';
  nextBtn.setAttribute('aria-label', 'Next events');
  const todayBtn = el('button', 'event-list-today', 'Today');
  todayBtn.type = 'button';
  const range = el('h2', 'event-list-range');
  range.setAttribute('aria-live', 'polite');
  nav.append(prevBtn, nextBtn, todayBtn, range);
  const results = el('div', 'event-list-results');

  let renderSeq = 0;
  const render = async () => {
    renderSeq += 1;
    const seq = renderSeq;
    const past = state.past === '1';
    let pool = selectEvents(events, state);
    if (state.q) {
      // fuzzy relevance ranking (scripts/fuzzy-search); falls back to the
      // chronological pool above when the query is empty or the engine is unavailable
      const ranked = await rankedEvents(events, state);
      if (seq !== renderSeq) return; // a newer render superseded this one
      if (ranked) pool = ranked;
    }
    const pages = Math.max(1, Math.ceil(pool.length / pageSize));
    const page = Math.min(pageOf(state), pages);
    const slice = pool.slice((page - 1) * pageSize, page * pageSize);
    block.dataset.page = page;
    block.dataset.count = pool.length;

    prevBtn.disabled = page <= 1;
    nextBtn.disabled = page >= pages;
    todayBtn.disabled = page <= 1;

    if (slice.length) {
      if (state.q) {
        // ranked results are not chronological; the date-range label would mislead
        range.textContent = `${pool.length} ${pool.length === 1 ? 'result' : 'results'}`;
      } else {
        const first = slice[0].start;
        const last = slice[slice.length - 1].start;
        const [from, to] = past ? [last, first] : [first, last];
        const now = !past && page === 1 && !state.from && !state.to;
        const fromLabel = now ? 'Now' : fmtDate.format(from);
        range.textContent = sameDay(from, to) && !now ? fromLabel : `${fromLabel} - ${fmtDate.format(to)}`;
      }
    } else {
      range.textContent = past ? 'Past events' : 'Upcoming events';
    }

    if (!slice.length) {
      results.replaceChildren(buildEmpty(config));
      return;
    }
    const frag = document.createDocumentFragment();
    let currentMonth = '';
    let ul;
    slice.forEach((ev) => {
      const month = fmtMonth.format(ev.start);
      if (month !== currentMonth) {
        currentMonth = month;
        frag.append(el('h3', 'event-list-month', month));
        ul = el('ul', 'event-list-items');
        frag.append(ul);
      }
      ul.append(buildCard(ev, { cards: false }));
    });
    results.replaceChildren(frag);
  };

  const goTo = (page) => {
    state = { ...state, page: page > 1 ? page : '' };
    render();
    block.scrollIntoView({ behavior: 'smooth', block: 'start' });
    wire.emit('pageChange', { page: page > 1 ? page : '' });
  };
  prevBtn.addEventListener('click', () => goTo(pageOf(state) - 1));
  nextBtn.addEventListener('click', () => goTo(pageOf(state) + 1));
  todayBtn.addEventListener('click', () => goTo(1));

  const children = [];
  if (intro.childNodes.length) children.push(intro);
  children.push(nav, results);
  block.replaceChildren(...children);
  render();

  wire.on('filterState', (value) => {
    state = withLocked(normalizeState(value || {}), locked);
    render();
  });
}

/**
 * Event list: native, dependency-free list of events from a query index or sheet.
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  // created from a wiring binding (before registration stamps the id) → list shape
  const fromWiring = block.hasAttribute('data-wiring-block-id');
  const wire = wiringHandle(block, 'event-list', wiringPorts);
  const { config, subscribeLinks, intro } = readAuthoring(block);
  const cards = block.classList.contains('related-cards');
  const listOnly = !cards && (fromWiring || /^(off|no|false)$/i.test(config.toolbar || ''));
  // read by the wiring dedupe rule (scripts/wiring.js): a combined list covers event-filter too
  if (cards) block.dataset.shape = 'cards';
  else block.dataset.shape = listOnly ? 'list' : 'combined';
  const subscribe = cards || listOnly ? null : buildSubscribe(subscribeLinks);
  if (cards && subscribeLinks.length) {
    const p = el('p', 'event-list-subscribe');
    p.append(...subscribeLinks);
    intro.append(p);
  }

  block.replaceChildren(...[intro].filter((n) => n.childNodes.length));
  block.setAttribute('aria-busy', 'true');

  let events = [];
  try {
    const { rows } = await queryIndexWithFallback(indexSources({
      source: config.source,
      fallback: config.fallback,
      defaultSource: DEFAULT_SOURCE,
      defaultFallback: DEFAULT_EVENT_FALLBACK,
    }), { sheet: config.sheet });
    events = rows.map(normaliseEvent).filter((e) => e.title || e.path);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('event-list: could not load events', e);
  }

  if (cards) renderCards(block, events, config, intro);
  else if (listOnly) renderListOnly(block, events, config, intro, wire);
  else renderList(block, events, config, intro, subscribe);
  block.removeAttribute('aria-busy');
}
