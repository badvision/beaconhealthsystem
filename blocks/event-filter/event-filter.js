/*
 * Event filter: the events calendar toolbar (keyword search, past/upcoming toggle,
 * date range, category/venue/day/time/city filters, subscribe links). The page's
 * events filter state owner; the list is event-list.
 *
 * Wire Blocks (registers as `event-filter-<n>`):
 *   output `filterState` { q, facets: {category, venue, city, day, time}, past, from, to,
 *          page, sort }  →  event-list-<n>.filterState, urlSync
 *          `q,category,venue,city,day,time,from,to,past,page`
 *   input  `pageChange` {page}  from event-list (paging), re-emitted in filterState
 *          `prefill` {q, category, venue, ...}  sets the filter (e.g. from another block)
 * Old deep links keep working (scripts/events.js EVENT_SCHEMA): ?q ?category ?venue ?city
 * ?past=1 of the combined event-list, plus The Events Calendar's ?tribe-bar-search,
 * ?tribe-bar-date, ?eventDisplay=past, ?tribe_eventcategory, ?tribe_venue.
 * Locked pre-filters: dimensions set in the binding of a wired event-list (or this block's
 * own binding), e.g. `venue: {meta:venue}`, are not offered as filters.
 */
import { readKeyValueRows, indexSources, queryIndexWithFallback } from '../../scripts/query-index.js';
import { wiringHandle } from '../../scripts/wiring.js';
import {
  DEFAULT_EVENT_SOURCE, DEFAULT_EVENT_FALLBACK, EVENT_SCHEMA, EVENT_LOCK_KEYS, normaliseEvent,
  filterOptions, eventMatches,
} from '../../scripts/events.js';
import {
  stateFromParams, legacyParams, withoutParams, normalizeState, splitValues, toPage, withLocked,
  matchOption,
} from '../../scripts/filter-state.js';

let instance = 0;

export const wiringPorts = { inputs: ['pageChange', 'prefill'], outputs: ['filterState'] };

const SUBSCRIBE_RE = /\.ics(\?|$)|^webcal:|calendar\.google\.com|outlook\.(live|office)\.com/i;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

const on = (v, dflt = true) => (v === undefined || v === '' ? dflt : !/^(off|no|false|0)$/i.test(v));

/**
 * Subscribe links from config: authored links in the cell, a JSON array of
 * {label, url}, or `Label|url` items separated by new lines or semicolons.
 * @returns {{label: string, url: string}[]}
 */
export function parseSubscribeLinks(value, cell) {
  const anchors = cell ? [...cell.querySelectorAll('a[href]')] : [];
  if (anchors.length) return anchors.map((a) => ({ label: a.textContent.trim(), url: a.getAttribute('href') }));
  const text = `${value || ''}`.trim();
  if (!text) return [];
  if (text.startsWith('[')) {
    try {
      return JSON.parse(text).filter((x) => x && x.url)
        .map((x) => ({ label: `${x.label || x.title || ''}`.trim(), url: `${x.url}` }));
    } catch (e) { /* fall through */ }
  }
  return text.split(/\n|;/).map((item) => item.trim()).filter(Boolean).map((item) => {
    const [label, url] = item.includes('|') ? item.split('|').map((x) => x.trim()) : ['', item];
    return { label, url };
  })
    .filter((x) => /^(https?:|webcal:|\/)/i.test(x.url));
}

function buildSubscribe(links) {
  if (!links.length) return null;
  const wrap = el('div', 'event-filter-subscribe');
  const anchor = ({ label, url }) => {
    const a = el('a', '', label || 'Subscribe to calendar');
    a.href = url;
    return a;
  };
  if (links.length === 1) {
    const a = anchor(links[0]);
    a.className = 'button secondary';
    wrap.append(a);
    return wrap;
  }
  const details = el('details');
  const summary = el('summary', 'button secondary', 'Subscribe to calendar');
  const ul = el('ul');
  links.forEach((link) => {
    const li = el('li');
    li.append(anchor(link));
    ul.append(li);
  });
  details.append(summary, ul);
  wrap.append(details);
  document.addEventListener('click', (e) => {
    if (details.open && !details.contains(e.target)) details.open = false;
  });
  return wrap;
}

/** Locked pre-filters: this block's binding + the bindings of the lists it feeds. */
function lockedFilters(wire, config) {
  const locked = {};
  const take = (row) => EVENT_LOCK_KEYS.forEach((k) => {
    if (row && row[k] && !locked[k]) locked[k] = row[k];
  });
  take(config);
  wire.wiresFrom('filterState').forEach((w) => take(wire.bus && wire.bus.binding(w.targetBlock)));
  return locked;
}

export default async function decorate(block) {
  instance += 1;
  const uid = `event-filter-${instance}`;
  const wire = wiringHandle(block, 'event-filter', wiringPorts);
  const bus = window.hlx && window.hlx.blockBus;
  const { config, rest } = readKeyValueRows(block);
  const subscribeLinks = parseSubscribeLinks(config.subscribe, config['subscribe-el']);
  // authored subscribe links in content rows (block table)
  rest.forEach((row) => row.querySelectorAll('a[href]').forEach((a) => {
    if (SUBSCRIBE_RE.test(a.getAttribute('href'))) subscribeLinks.push({ label: a.textContent.trim(), url: a.getAttribute('href') });
  }));
  const shown = splitValues(config.facets || 'category,venue,day,time,city');
  const labels = {
    search: config['search-placeholder'] || config.placeholder || 'Search for events',
    button: config['button-label'] || 'Find Events',
    title: config.title || 'Filters',
  };

  const readUrl = (params) => stateFromParams(params, EVENT_SCHEMA);
  let state = readUrl(new URLSearchParams(window.location.search));

  const emit = () => {
    state = normalizeState(state);
    block.dataset.state = JSON.stringify(state);
    if (bus) wire.emit('filterState', state);
  };

  // UI ------------------------------------------------------------------------------
  const search = el('form', 'event-filter-search');
  search.setAttribute('role', 'search');
  const inputId = `${uid}-q`;
  const searchLabel = el('label', 'event-filter-label-hidden', labels.search);
  searchLabel.htmlFor = inputId;
  const input = el('input');
  input.type = 'search';
  input.id = inputId;
  input.name = 'q';
  input.placeholder = labels.search;
  const submit = el('button', 'button', labels.button);
  submit.type = 'submit';
  search.append(searchLabel, input, submit);

  const modeBtn = el('button', 'event-filter-mode');
  modeBtn.type = 'button';

  const panel = el('div', 'event-filter-panel');
  panel.append(el('h2', 'event-filter-title', labels.title));

  const dates = el('div', 'event-filter-dates');
  dates.setAttribute('role', 'group');
  const datesTitle = el('span', 'event-filter-dates-title', 'Date range');
  datesTitle.id = `${uid}-dates`;
  dates.setAttribute('aria-labelledby', datesTitle.id);
  dates.append(datesTitle);
  const dateInput = (name, text) => {
    const wrap = el('div', 'event-filter-field');
    const lbl = el('label', '', text);
    const field = el('input');
    field.type = 'date';
    field.name = name;
    field.id = `${uid}-${name}`;
    lbl.htmlFor = field.id;
    wrap.append(lbl, field);
    dates.append(wrap);
    return field;
  };
  const fromInput = dateInput('from', 'From');
  const toInput = dateInput('to', 'To');

  const selects = {};
  const subscribe = buildSubscribe(subscribeLinks);

  const children = [search];
  if (on(config['past-toggle'])) children.push(modeBtn);
  if (on(config['date-range'])) panel.append(dates);
  children.push(panel);
  if (subscribe) children.push(subscribe);
  block.replaceChildren(...children);

  const syncDom = () => {
    input.value = state.q || '';
    fromInput.value = state.from || '';
    toInput.value = state.to || '';
    const past = state.past === '1';
    modeBtn.textContent = past ? 'Upcoming events' : 'Past events';
    modeBtn.setAttribute('aria-pressed', past ? 'true' : 'false');
    Object.entries(selects).forEach(([name, select]) => {
      const value = (state.facets[name] || [])[0] || '';
      const match = matchOption([...select.options].map((o) => o.value).filter(Boolean), value);
      if (value && !match) {
        const opt = el('option', '', value);
        opt.value = value;
        select.append(opt);
      }
      select.value = match || value;
    });
  };

  const change = (mutate) => {
    mutate();
    state.page = '';
    emit();
    syncDom();
  };

  search.addEventListener('submit', (e) => {
    e.preventDefault();
    change(() => { state.q = input.value.trim(); });
  });
  input.addEventListener('search', () => {
    if (!input.value) change(() => { state.q = ''; });
  });
  modeBtn.addEventListener('click', () => change(() => { state.past = state.past === '1' ? '' : '1'; }));
  fromInput.addEventListener('change', () => change(() => { state.from = fromInput.value; }));
  toInput.addEventListener('change', () => change(() => { state.to = toInput.value; }));

  syncDom();

  // canonical URL: legacy aliases (?query-style names) are dropped once they are mapped
  const legacy = legacyParams(window.location.search, EVENT_SCHEMA);
  emit();
  if (legacy.length && bus && wire.wiresFrom('filterState').some((w) => w.urlSync)) {
    const qs = withoutParams(window.location.search, legacy);
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`);
  }

  if (bus) {
    wire.urlState((params) => readUrl(params));
    // URL hydration (bus start) and Studio re-binds deliver the state here
    wire.on('filterState', (value) => {
      state = normalizeState({ ...state, ...value });
      syncDom();
    });
    wire.on('pageChange', (value) => {
      const page = toPage(value && value.page);
      if (page === state.page) return;
      state.page = page;
      emit();
    });
    wire.on('prefill', (value) => {
      if (!value || typeof value !== 'object') return;
      change(() => {
        if (value.q !== undefined) state.q = `${value.q}`;
        ['category', 'venue', 'city', 'day', 'time'].forEach((k) => {
          if (value[k] !== undefined) state.facets[k] = splitValues(value[k]);
        });
      });
    });
  }

  // facet options come from the data (minus locked dimensions)
  block.setAttribute('aria-busy', 'true');
  let events = [];
  try {
    const { rows } = await queryIndexWithFallback(indexSources({
      source: config.source,
      fallback: config.fallback,
      defaultSource: DEFAULT_EVENT_SOURCE,
      defaultFallback: DEFAULT_EVENT_FALLBACK,
    }), { sheet: config.sheet });
    events = rows.map(normaliseEvent).filter((e) => e.title || e.path);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('event-filter: could not load events', e);
  }
  const locked = lockedFilters(wire, config);
  const scoped = events.filter((ev) => eventMatches(ev, withLocked({}, locked)));
  filterOptions(scoped)
    .filter(([name]) => shown.includes(name) && !locked[name])
    .forEach(([name, label, values]) => {
      const wrap = el('div', 'event-filter-field event-filter-select');
      const selectId = `${uid}-${name}`;
      const lbl = el('label', '', label);
      lbl.htmlFor = selectId;
      const select = el('select');
      select.id = selectId;
      select.name = name;
      const all = el('option', '', `All ${label.toLowerCase()}`);
      all.value = '';
      select.append(all);
      values.forEach((v) => {
        const opt = el('option', '', v);
        opt.value = v;
        select.append(opt);
      });
      select.addEventListener('change', () => change(() => {
        state.facets[name] = select.value ? [select.value] : [];
      }));
      selects[name] = select;
      wrap.append(lbl, select);
      panel.append(wrap);
    });
  syncDom();
  block.removeAttribute('aria-busy');
}
