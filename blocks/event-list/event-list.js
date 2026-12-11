import { createOptimizedPicture } from '../../scripts/aem.js';
import { queryIndex, splitList, parseIndexDate } from '../../scripts/query-index.js';

const DEFAULT_SOURCE = '/events/query-index.json';

/* config row keys (first cell, normalised) -> config name */
const CONFIG_KEYS = {
  source: 'source',
  index: 'source',
  'query-index': 'source',
  data: 'source',
  sheet: 'sheet',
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
};

/* index column aliases, first match wins */
const FIELDS = {
  title: ['title', 'eventTitle', 'name'],
  path: ['path', 'url'],
  start: ['startDate', 'start', 'eventStart', 'date', 'eventDate'],
  end: ['endDate', 'end', 'eventEnd'],
  allDay: ['allDay', 'all-day'],
  venue: ['venue', 'location', 'eventVenue'],
  organizer: ['organizer', 'eventOrganizer'],
  series: ['series', 'eventSeries'],
  city: ['city', 'venueCity'],
  category: ['category', 'categories', 'eventCategory', 'tags'],
  image: ['image', 'thumbnail'],
  description: ['description', 'excerpt', 'summary'],
};

const SUBSCRIBE_RE = /\.ics(\?|$)|^webcal:|calendar\.google\.com|outlook\.(live|office)\.com|subscribe|add to calendar|export/i;

function toKey(text) {
  return text.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function pick(row, names) {
  const name = names.find((n) => row[n] !== undefined && row[n] !== '');
  return name ? row[name] : '';
}

function normalise(row) {
  const start = parseIndexDate(pick(row, FIELDS.start));
  const end = parseIndexDate(pick(row, FIELDS.end)) || start;
  const allDayRaw = `${pick(row, FIELDS.allDay)}`.toLowerCase();
  return {
    title: `${pick(row, FIELDS.title)}`.trim(),
    path: `${pick(row, FIELDS.path)}`.trim(),
    start,
    end,
    allDay: allDayRaw === 'true' || allDayRaw === 'yes' || allDayRaw === '1',
    venue: `${pick(row, FIELDS.venue)}`.trim(),
    organizer: `${pick(row, FIELDS.organizer)}`.trim(),
    series: `${pick(row, FIELDS.series)}`.trim(),
    city: `${pick(row, FIELDS.city)}`.trim(),
    categories: splitList(pick(row, FIELDS.category)),
    image: `${pick(row, FIELDS.image)}`.trim(),
    description: `${pick(row, FIELDS.description)}`.trim(),
  };
}

// Events are shown in the site's local time (Beacon: northern Indiana / southwest Michigan,
// US Eastern), like the source calendar, whatever the visitor's own time zone.
const TIME_ZONE = 'America/Indiana/Indianapolis';
const fmt = (opts) => new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, ...opts });
const fmtDate = fmt({ month: 'long', day: 'numeric', year: 'numeric' });
const fmtDayMonth = fmt({ month: 'long', day: 'numeric' });
const fmtTime = fmt({ hour: 'numeric', minute: '2-digit' });
const fmtMonth = fmt({ month: 'long', year: 'numeric' });
const fmtWeekday = fmt({ weekday: 'long' });
const fmtBadgeMonth = fmt({ month: 'short' });
const fmtParts = fmt({
  year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23',
});

/** Calendar fields of a date in the site time zone. */
function zoned(d) {
  const parts = Object.fromEntries(fmtParts.formatToParts(d).map((x) => [x.type, x.value]));
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour) % 24,
  };
}

function sameDay(a, b) {
  const x = zoned(a);
  const y = zoned(b);
  return x.year === y.year && x.month === y.month && x.day === y.day;
}

function formatDay(d) {
  return zoned(d).year === zoned(new Date()).year ? fmtDayMonth.format(d) : fmtDate.format(d);
}

/** "December 7 @ 6:30 pm - 9:00 pm" style range */
function formatRange(ev) {
  const { start, end, allDay } = ev;
  if (!start) return '';
  const time = (d) => fmtTime.format(d).toLowerCase();
  if (allDay) {
    return sameDay(start, end) ? formatDay(start) : `${formatDay(start)} - ${formatDay(end)}`;
  }
  if (sameDay(start, end)) {
    const endTime = end.getTime() !== start.getTime() ? ` - ${time(end)}` : '';
    return `${formatDay(start)} @ ${time(start)}${endTime}`;
  }
  return `${formatDay(start)} @ ${time(start)} - ${formatDay(end)} @ ${time(end)}`;
}

function timeOfDay(d) {
  const h = zoned(d).hour;
  if (h < 12) return 'Morning';
  if (h < 17) return 'Afternoon';
  return 'Evening';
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

function uniqueSorted(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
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
  const cat = (config.category || '').toLowerCase();
  const list = events
    .filter((e) => e.end && e.end >= now && e.path.replace(/\/$/, '') !== here)
    .filter((e) => !cat || e.categories.some((c) => c.toLowerCase() === cat))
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
  const dims = [
    ['category', 'Event Category', uniqueSorted(events.flatMap((e) => e.categories))],
    ['venue', 'Venues', uniqueSorted(events.map((e) => e.venue))],
    ['day', 'Day', ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
      .filter((d) => events.some((e) => e.start && fmtWeekday.format(e.start) === d))],
    ['time', 'Time', ['Morning', 'Afternoon', 'Evening']
      .filter((t) => events.some((e) => e.start && !e.allDay && timeOfDay(e.start) === t))],
    ['city', 'City', uniqueSorted(events.map((e) => e.city))],
  ];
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

  const matches = (ev) => {
    const cat = state.category.toLowerCase();
    if (cat && !ev.categories.some((c) => c.toLowerCase() === cat)) return false;
    if (state.venue && ev.venue.toLowerCase() !== state.venue.toLowerCase()) return false;
    const org = state.organizer.toLowerCase();
    if (org && !splitList(ev.organizer).some((o) => o.toLowerCase() === org)) return false;
    if (state.series && ev.series.toLowerCase() !== state.series.toLowerCase()) return false;
    if (state.city && ev.city.toLowerCase() !== state.city.toLowerCase()) return false;
    if (state.day && (!ev.start || fmtWeekday.format(ev.start) !== state.day)) return false;
    if (state.time && (!ev.start || ev.allDay || timeOfDay(ev.start) !== state.time)) return false;
    if (state.q) {
      const hay = [ev.title, ev.description, ev.venue, ev.city, ...ev.categories].join(' ').toLowerCase();
      if (!state.q.toLowerCase().split(/\s+/).every((t) => hay.includes(t))) return false;
    }
    return true;
  };

  const render = () => {
    const now = new Date();
    const pool = events
      .filter((e) => e.start)
      .filter((e) => (state.past ? e.end < now : e.end >= now))
      .filter(matches)
      .sort((a, b) => (state.past ? b.start - a.start : a.start - b.start));
    const pages = Math.max(1, Math.ceil(pool.length / pageSize));
    state.page = Math.min(Math.max(state.page, 0), pages - 1);
    const slice = pool.slice(state.page * pageSize, (state.page + 1) * pageSize);

    prevBtn.disabled = state.page === 0;
    nextBtn.disabled = state.page >= pages - 1;
    todayBtn.disabled = !state.past && state.page === 0;
    modeBtn.textContent = state.past ? 'Upcoming events' : 'Past events';
    modeBtn.setAttribute('aria-pressed', state.past ? 'true' : 'false');

    if (slice.length) {
      const first = slice[0].start;
      const last = slice[slice.length - 1].start;
      const [from, to] = state.past ? [last, first] : [first, last];
      const fromLabel = !state.past && state.page === 0 ? 'Now' : fmtDate.format(from);
      range.textContent = sameDay(from, to) && fromLabel !== 'Now' ? fromLabel : `${fromLabel} - ${fmtDate.format(to)}`;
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
 * Event list: native, dependency-free list of events from a query index or sheet.
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  const { config, subscribeLinks, intro } = readAuthoring(block);
  const cards = block.classList.contains('related-cards');
  const subscribe = cards ? null : buildSubscribe(subscribeLinks);
  if (cards && subscribeLinks.length) {
    const p = el('p', 'event-list-subscribe');
    p.append(...subscribeLinks);
    intro.append(p);
  }

  block.replaceChildren(...[intro].filter((n) => n.childNodes.length));
  block.setAttribute('aria-busy', 'true');

  let events = [];
  try {
    const rows = await queryIndex(config.source || DEFAULT_SOURCE, { sheet: config.sheet });
    events = rows.map(normalise).filter((e) => e.title || e.path);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('event-list: could not load events', e);
  }

  if (cards) renderCards(block, events, config, intro);
  else renderList(block, events, config, intro, subscribe);
  block.removeAttribute('aria-busy');
}
