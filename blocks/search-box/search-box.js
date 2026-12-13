/*
 * Search box: keyword input for the Yext Answers site search. Results are search-results.
 *
 * Wire Blocks (registers as `search-box-<n>`):
 *   output `filterState` {q, facets: {}, page, sort}  → search-results-<n>.filterState,
 *          urlSync `q,page`
 *   inputs `searchQuery` {q}  the header search (header-1) on this page
 *          `prefill` {q}      fills the box without searching
 *          `pageChange` {page} from search-results (paging), re-emitted in filterState
 * Deep links: ?q= (canonical) and ?query= (combined site-search, header search and the
 * external search.beaconhealthsystem.org results page) restore the search.
 * Config `results-page`: when set to another page, the box submits there instead
 * (GET, param `query-param`, default `q` on this site, `query` on another host).
 */
import { readKeyValueRows } from '../../scripts/query-index.js';
import { wiringHandle } from '../../scripts/wiring.js';
import {
  SEARCH_SCHEMA, stateFromParams, legacyParams, withoutParams, normalizeState, toPage,
} from '../../scripts/filter-state.js';

let instance = 0;

export const wiringPorts = {
  inputs: ['searchQuery', 'prefill', 'pageChange'],
  outputs: ['filterState'],
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

/**
 * Where a search submits: `null` = this page (emit over the bus), else the URL to open.
 * @param {string} resultsPage config `results-page`
 * @param {string} q query
 * @param {string} here current page URL
 * @param {string} [param] query param name (default q on this site, query elsewhere)
 */
export function searchTarget(resultsPage, q, here, param) {
  if (!resultsPage) return null;
  const target = new URL(resultsPage, here);
  const current = new URL(here);
  if (target.origin === current.origin && target.pathname === current.pathname) return null;
  const name = param || (target.origin === current.origin ? 'q' : 'query');
  target.searchParams.set(name, q);
  return target.href;
}

export default function decorate(block) {
  instance += 1;
  const uid = `search-box-${instance}`;
  const wire = wiringHandle(block, 'search-box', wiringPorts);
  const bus = window.hlx && window.hlx.blockBus;
  const { config, rest } = readKeyValueRows(block);
  const labels = {
    placeholder: config.placeholder || 'How can we help? Ask Beacon.',
    submit: config['button-label'] || 'Search',
  };

  const intro = el('div', 'search-box-intro');
  rest.forEach((row) => [...row.children].forEach((cell) => {
    if (cell.textContent.trim() || cell.querySelector('picture')) {
      while (cell.firstChild) intro.append(cell.firstChild);
    }
  }));

  const form = el('form', 'search-box-form');
  form.setAttribute('role', 'search');
  const input = el('input');
  input.type = 'search';
  input.id = `${uid}-q`;
  input.name = 'q';
  input.placeholder = labels.placeholder;
  input.autocomplete = 'off';
  const label = el('label', 'search-box-label', labels.placeholder);
  label.htmlFor = input.id;
  const button = el('button', 'search-box-submit');
  button.type = 'submit';
  button.setAttribute('aria-label', labels.submit);
  button.append(el('span', 'search-box-submit-label', labels.submit));
  form.append(label, input, button);
  block.replaceChildren(...(intro.childNodes.length ? [intro] : []), form);

  const readUrl = (params) => stateFromParams(params, SEARCH_SCHEMA);
  let state = readUrl(new URLSearchParams(window.location.search));
  input.value = state.q;

  const emit = () => {
    state = normalizeState(state);
    block.dataset.state = JSON.stringify(state);
    if (bus) wire.emit('filterState', state);
  };

  const search = (q) => {
    const target = searchTarget(config['results-page'], q, window.location.href, config['query-param']);
    if (target) {
      window.location.href = target;
      return;
    }
    state.q = q;
    state.page = '';
    emit();
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) {
      input.focus();
      return;
    }
    search(q);
  });

  const legacy = legacyParams(window.location.search, SEARCH_SCHEMA);
  emit();
  if (legacy.length && bus && wire.wiresFrom('filterState').some((w) => w.urlSync)) {
    const qs = withoutParams(window.location.search, legacy);
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`);
  }

  if (!bus) return;
  wire.urlState((params) => readUrl(params));
  wire.on('filterState', (value) => {
    state = normalizeState({ ...state, ...value });
    if (document.activeElement !== input) input.value = state.q;
  });
  wire.on('searchQuery', (value) => {
    const q = `${(value && (value.q ?? value.query)) || ''}`.trim();
    if (!q) return;
    input.value = q;
    search(q);
  });
  wire.on('prefill', (value) => {
    const q = value && (value.q ?? value.query);
    if (q !== undefined) input.value = `${q}`;
  });
  wire.on('pageChange', (value) => {
    const page = toPage(value && value.page);
    if (page === state.page) return;
    state.page = page;
    emit();
  });
}
