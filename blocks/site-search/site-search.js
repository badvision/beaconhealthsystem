import { readKeyValueRows } from '../../scripts/query-index.js';
import { yextSettings, yextQuery, entityUrl } from '../../scripts/yext.js';

const PARAM = 'query';
let instance = 0;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function resultTitle(data) {
  return data.name || data.question || data.title || '';
}

function resultSnippet(result) {
  const data = result.data || {};
  const fields = result.highlightedFields || {};
  const hl = fields.s_snippet?.value || fields.description?.value;
  const text = hl || data.s_snippet || data.description || data.answer || data.richTextDescription || '';
  const plain = `${text}`.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return plain.length > 240 ? `${plain.slice(0, 237)}...` : plain;
}

function renderResult(result) {
  const data = result.data || {};
  const li = el('li', 'site-search-result');
  const url = entityUrl(data) || data.c_url || data.url || '';
  const title = el('h3', 'site-search-result-title');
  if (url) {
    const a = el('a', '', resultTitle(data));
    a.href = url;
    title.append(a);
  } else {
    title.textContent = resultTitle(data);
  }
  li.append(title);
  const snippet = resultSnippet(result);
  if (snippet) li.append(el('p', 'site-search-result-snippet', snippet));
  return li;
}

async function runSearch(settings, query, results, status, labels) {
  results.replaceChildren();
  results.setAttribute('aria-busy', 'true');
  status.textContent = labels.loading;
  try {
    const { results: items, total } = await yextQuery(settings, query);
    if (!items.length) {
      status.textContent = labels.empty.replace('{query}', query);
    } else {
      status.textContent = labels.count.replace('{count}', total).replace('{query}', query);
      const list = el('ol', 'site-search-results-list');
      items.forEach((r) => list.append(renderResult(r)));
      results.append(list);
    }
  } catch (e) {
    status.textContent = labels.error;
  }
  results.removeAttribute('aria-busy');
}

export default async function decorate(block) {
  instance += 1;
  const { config, rest } = readKeyValueRows(block);
  const settings = yextSettings(config, { experienceKey: 'beacon_health_answers', limit: 20 });
  const labels = {
    placeholder: config.placeholder || 'How can we help? Ask Beacon.',
    submit: config['button-label'] || 'Search',
    loading: config['loading-message'] || 'Searching...',
    empty: config['empty-message'] || 'No results found for "{query}".',
    error: config['error-message'] || 'Search is unavailable right now. Please try again later.',
    count: config['count-message'] || '{count} results for "{query}"',
  };
  const resultsPage = config['results-page'] || '';

  const intro = el('div', 'site-search-intro');
  rest.forEach((row) => [...row.children].forEach((cell) => {
    // authored inputs/buttons from the source are replaced by the block's own form
    if (cell.textContent.trim() || cell.querySelector('picture')) {
      while (cell.firstChild) intro.append(cell.firstChild);
    }
  }));

  const inputId = `site-search-input-${instance}`;
  const form = el('form', 'site-search-form');
  form.setAttribute('role', 'search');
  form.method = 'get';
  form.action = resultsPage || window.location.pathname;
  const label = el('label', 'site-search-label', labels.placeholder);
  label.htmlFor = inputId;
  const input = el('input');
  input.type = 'search';
  input.id = inputId;
  input.name = PARAM;
  input.placeholder = labels.placeholder;
  input.autocomplete = 'off';
  const button = el('button', 'site-search-submit');
  button.type = 'submit';
  button.setAttribute('aria-label', labels.submit);
  button.append(el('span', 'site-search-submit-label', labels.submit));
  form.append(label, input, button);

  const status = el('p', 'site-search-status');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  const results = el('div', 'site-search-results');

  const onResultsPage = !resultsPage
    || new URL(resultsPage, window.location.href).pathname === window.location.pathname;

  block.replaceChildren(...(intro.childNodes.length ? [intro] : []), form);
  if (onResultsPage) block.append(status, results);

  const configured = Boolean(settings.apiKey && settings.experienceKey);
  form.addEventListener('submit', (e) => {
    const query = input.value.trim();
    if (!query) {
      e.preventDefault();
      input.focus();
      return;
    }
    if (!onResultsPage || !configured) return; // navigate to results page / plain GET
    e.preventDefault();
    const url = new URL(window.location.href);
    url.searchParams.set(PARAM, query);
    window.history.pushState({}, '', url);
    runSearch(settings, query, results, status, labels);
  });

  const initial = new URLSearchParams(window.location.search).get(PARAM) || '';
  input.value = initial;
  if (onResultsPage && initial) {
    if (configured) await runSearch(settings, initial, results, status, labels);
    else status.textContent = labels.error;
  }
}
