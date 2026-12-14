/*
 * News filter: keyword search plus category / tag / author filters for a news listing.
 * The page's news filter state owner; the list is article-list.
 *
 * Wire Blocks (registers as `news-filter-<n>`):
 *   output `filterState` { q, facets: {category, tag, author}, page, sort }
 *          → article-list-<n>.filterState, urlSync `q,category,tag,author,page`
 *   input  `pageChange` {page}  from article-list (paging), re-emitted in filterState
 *          `prefill` {q, category, tag, author}  sets the filter
 * Old deep links keep working (scripts/news.js NEWS_SCHEMA): ?q ?category ?tag ?author
 * ?page of article-list, plus WordPress ?s ?paged ?category_name ?author_name.
 * Locked pre-filters: category/tag/author set in a wired article-list's binding (or this
 * block's own) are not offered.
 */
import { readKeyValueRows, indexSources, queryIndexWithFallback } from '../../scripts/query-index.js';
import { wiringHandle } from '../../scripts/wiring.js';
import {
  NEWS_DEFAULTS, NEWS_SCHEMA, NEWS_LOCK_KEYS, toArticle, scopeArticles, articleMatches,
  newsFacetValues,
} from '../../scripts/news.js';
import {
  stateFromParams, legacyParams, withoutParams, normalizeState, splitValues, toPage, withLocked,
  matchOption,
} from '../../scripts/filter-state.js';

let instance = 0;

export const wiringPorts = { inputs: ['pageChange', 'prefill'], outputs: ['filterState'] };

const FACET_LABELS = { category: 'Category', tag: 'Tag', author: 'Author' };
const ALL_LABELS = { category: 'All categories', tag: 'All tags', author: 'All authors' };

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function lockedFilters(wire, config) {
  const locked = {};
  const take = (row) => NEWS_LOCK_KEYS.forEach((k) => {
    if (row && row[k] && !locked[k]) locked[k] = row[k];
  });
  take(config);
  wire.wiresFrom('filterState').forEach((w) => take(wire.bus && wire.bus.binding(w.targetBlock)));
  return locked;
}

export default async function decorate(block) {
  instance += 1;
  const uid = `news-filter-${instance}`;
  const wire = wiringHandle(block, 'news-filter', wiringPorts);
  const bus = window.hlx && window.hlx.blockBus;
  const { config } = readKeyValueRows(block);
  const shown = splitValues(config.facets || 'category,author')
    .filter((f) => Object.keys(FACET_LABELS).includes(f));
  const max = parseInt(config['max-options'], 10) || 40;
  const labels = {
    search: config['search-placeholder'] || config.placeholder || 'Search news',
    button: config['button-label'] || 'Search',
    reset: config['reset-label'] || 'Clear filters',
  };

  const readUrl = (params) => stateFromParams(params, NEWS_SCHEMA);
  let state = readUrl(new URLSearchParams(window.location.search));
  const emit = () => {
    state = normalizeState(state);
    block.dataset.state = JSON.stringify(state);
    if (bus) wire.emit('filterState', state);
  };

  const form = el('form', 'news-filter-form');
  form.setAttribute('role', 'search');
  const qWrap = el('div', 'news-filter-field news-filter-keyword');
  const qLabel = el('label', 'news-filter-label-hidden', labels.search);
  const input = el('input');
  input.type = 'search';
  input.id = `${uid}-q`;
  input.name = 'q';
  input.placeholder = labels.search;
  qLabel.htmlFor = input.id;
  const submit = el('button', 'button', labels.button);
  submit.type = 'submit';
  qWrap.append(qLabel, input, submit);
  const facetsWrap = el('div', 'news-filter-facets');
  const reset = el('button', 'news-filter-reset', labels.reset);
  reset.type = 'button';
  form.append(qWrap, facetsWrap, reset);
  block.replaceChildren(form);

  const selects = {};
  const syncDom = () => {
    input.value = state.q || '';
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
    reset.hidden = !state.q && !Object.values(state.facets).some((v) => v.length);
  };
  const change = (mutate) => {
    mutate();
    state.page = '';
    emit();
    syncDom();
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    change(() => { state.q = input.value.trim(); });
  });
  input.addEventListener('search', () => {
    if (!input.value) change(() => { state.q = ''; });
  });
  reset.addEventListener('click', () => change(() => {
    state.q = '';
    Object.keys(state.facets).forEach((k) => { state.facets[k] = []; });
  }));
  syncDom();

  const legacy = legacyParams(window.location.search, NEWS_SCHEMA);
  emit();
  if (legacy.length && bus && wire.wiresFrom('filterState').some((w) => w.urlSync)) {
    const qs = withoutParams(window.location.search, legacy);
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`);
  }

  if (bus) {
    wire.urlState((params) => readUrl(params));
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
        Object.keys(FACET_LABELS).forEach((k) => {
          if (value[k] !== undefined) state.facets[k] = splitValues(value[k]);
        });
      });
    });
  }

  // options from the index, in the scope of the list (path/template + locked filters)
  block.setAttribute('aria-busy', 'true');
  let articles = [];
  try {
    const { rows } = await queryIndexWithFallback(indexSources({
      source: config.index || config.source,
      fallback: config.fallback,
      defaultSource: NEWS_DEFAULTS.index,
      defaultFallback: NEWS_DEFAULTS.fallback,
    }), { sheet: config.sheet });
    articles = rows.map(toArticle);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('news-filter: index unavailable', e);
  }
  const locked = lockedFilters(wire, config);
  const scoped = scopeArticles(articles, config, window.location.pathname)
    .filter((a) => articleMatches(a, withLocked({}, locked)));
  shown.filter((name) => !locked[name]).forEach((name) => {
    const values = newsFacetValues(scoped, name, max);
    if (!values.length) return;
    const wrap = el('div', 'news-filter-field news-filter-select');
    const label = el('label', '', config[`${name}-label`] || FACET_LABELS[name]);
    const select = el('select');
    select.id = `${uid}-${name}`;
    select.name = name;
    label.htmlFor = select.id;
    const all = el('option', '', config[`${name}-all-label`] || ALL_LABELS[name]);
    all.value = '';
    select.append(all, ...values.map((v) => {
      const opt = el('option', '', v);
      opt.value = v;
      return opt;
    }));
    select.addEventListener('change', () => change(() => {
      state.facets[name] = select.value ? [select.value] : [];
    }));
    selects[name] = select;
    wrap.append(label, select);
    facetsWrap.append(wrap);
  });
  syncDom();
  block.removeAttribute('aria-busy');
}
