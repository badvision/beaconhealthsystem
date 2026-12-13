/*
 * Search results: Yext Answers results for the query of a wired search-box.
 *
 * Wire Blocks (registers as `search-results-<n>`):
 *   input  `filterState` {q, page}  from search-box-<n> (an empty q clears the results)
 *   output `selectedItem` {id, title, url, record}  the visitor opened a result
 *          `pageChange` {page}  the visitor paged (wire it back to the search box so
 *          `page` is URL-synced)
 * Binding config: API Key, Experience Key (default beacon_health_answers), Vertical Key,
 * Locale, Version, Endpoint, Limit (default 20) and the status messages.
 */
import { readKeyValueRows } from '../../scripts/query-index.js';
import { wiringHandle } from '../../scripts/wiring.js';
import {
  yextSettings, yextQuery, resultTitle, resultSnippet, resultUrl,
} from '../../scripts/yext.js';
import { pageOf } from '../../scripts/filter-state.js';

export const wiringPorts = { inputs: ['filterState'], outputs: ['selectedItem', 'pageChange'] };

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

/** Status line text for a result count (pure). */
export function statusText(labels, { q, total, count }) {
  if (!q) return '';
  if (!count) return labels.empty.replace('{query}', q);
  return labels.count.replace('{count}', total).replace('{query}', q);
}

export default function decorate(block) {
  const wire = wiringHandle(block, 'search-results', wiringPorts);
  const bus = window.hlx && window.hlx.blockBus;
  const { config } = readKeyValueRows(block);
  const settings = yextSettings(config, { experienceKey: 'beacon_health_answers', limit: 20 });
  const limit = parseInt(settings.limit, 10) || 20;
  const labels = {
    loading: config['loading-message'] || 'Searching...',
    empty: config['empty-message'] || 'No results found for "{query}".',
    error: config['error-message'] || 'Search is unavailable right now. Please try again later.',
    count: config['count-message'] || '{count} results for "{query}"',
  };
  const configured = Boolean(settings.apiKey && settings.experienceKey);

  const status = el('p', 'search-results-status');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  const results = el('div', 'search-results-list-wrap');
  block.replaceChildren(status, results);

  let current = '';
  let records = [];

  const pager = (page, pages) => {
    const nav = el('nav', 'search-results-pagination');
    nav.setAttribute('aria-label', 'Search results pages');
    const button = (text, target, disabled) => {
      const b = el('button', 'button secondary', text);
      b.type = 'button';
      b.disabled = disabled;
      b.addEventListener('click', () => {
        if (bus) wire.emit('pageChange', { page: target > 1 ? target : '' });
        block.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      return b;
    };
    nav.append(button('Previous', page - 1, page <= 1), button('Next', page + 1, page >= pages));
    return nav;
  };

  const run = async (q, page) => {
    const key = `${q}|${page}`;
    if (key === current) return;
    current = key;
    results.replaceChildren();
    records = [];
    if (!q) {
      status.textContent = '';
      return;
    }
    if (!configured) {
      status.textContent = labels.error;
      return;
    }
    results.setAttribute('aria-busy', 'true');
    status.textContent = labels.loading;
    try {
      const extra = page > 1 ? { offset: (page - 1) * limit } : {};
      const { results: items, total } = await yextQuery(settings, q, extra);
      if (current !== key) return; // a newer query won
      records = items;
      status.textContent = statusText(labels, { q, total, count: items.length });
      if (items.length) {
        const list = el('ol', 'search-results-list');
        items.forEach((r, i) => {
          const data = r.data || {};
          const li = el('li', 'search-results-item');
          const title = el('h3', 'search-results-item-title');
          const url = resultUrl(data);
          if (url) {
            const a = el('a', '', resultTitle(data));
            a.href = url;
            a.dataset.index = i;
            title.append(a);
          } else {
            title.textContent = resultTitle(data);
          }
          li.append(title);
          const snippet = resultSnippet(r);
          if (snippet) li.append(el('p', 'search-results-item-snippet', snippet));
          list.append(li);
        });
        results.append(list);
        // the universal endpoint has no offset paging; vertical searches do
        const pages = settings.verticalKey ? Math.ceil(total / limit) : 1;
        if (pages > 1) results.append(pager(page, pages));
      }
    } catch (e) {
      status.textContent = labels.error;
    }
    results.removeAttribute('aria-busy');
  };

  results.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-index]');
    if (!a || !bus) return;
    const record = records[Number(a.dataset.index)] || {};
    const data = record.data || {};
    wire.emit('selectedItem', {
      id: data.id || data.uid || '', title: resultTitle(data), url: a.href, record: data,
    });
  });

  if (bus) {
    wire.on('filterState', (value) => {
      run(`${(value && value.q) || ''}`.trim(), pageOf(value));
    });
  }
}
