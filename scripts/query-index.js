/**
 * Small, dependency-free helper for reading EDS query indexes and sheets.
 * Handles paginated JSON (offset/limit/total) and multi-sheet responses.
 */

const cache = new Map();

/**
 * Fetches one page of a JSON sheet/index.
 * @param {string} url Index URL (e.g. /query-index.json)
 * @param {number} offset Row offset
 * @param {number} limit Page size
 * @param {string} [sheet] Optional sheet name
 * @returns {Promise<{data: object[], total: number}>}
 */
async function fetchPage(url, offset, limit, sheet) {
  const u = new URL(url, window.location.href);
  u.searchParams.set('offset', offset);
  u.searchParams.set('limit', limit);
  if (sheet) u.searchParams.set('sheet', sheet);
  const resp = await fetch(u);
  if (!resp.ok) throw new Error(`query index ${u.pathname} ${resp.status}`);
  const json = await resp.json();
  const data = Array.isArray(json.data) ? json.data : [];
  const total = Number.isFinite(json.total) ? json.total : data.length;
  return { data, total };
}

/**
 * Reads every row from a query index or sheet. Results are cached per URL/sheet.
 * @param {string} [url] Index URL; defaults to /query-index.json
 * @param {object} [opts]
 * @param {string} [opts.sheet] Sheet name
 * @param {number} [opts.chunk] Page size per request
 * @param {number} [opts.max] Hard row cap
 * @returns {Promise<object[]>}
 */
export async function queryIndex(url = '/query-index.json', { sheet, chunk = 500, max = 10000 } = {}) {
  const key = `${url}|${sheet || ''}`;
  if (!cache.has(key)) {
    cache.set(key, (async () => {
      const rows = [];
      let offset = 0;
      let total = Infinity;
      while (offset < total && rows.length < max) {
        // eslint-disable-next-line no-await-in-loop
        const page = await fetchPage(url, offset, chunk, sheet);
        rows.push(...page.data);
        ({ total } = page);
        if (!page.data.length) break;
        offset += page.data.length;
      }
      return rows;
    })().catch((e) => {
      cache.delete(key);
      throw e;
    }));
  }
  return cache.get(key);
}

/**
 * Splits a comma/semicolon separated index cell (tags, categories) into trimmed values.
 * Also accepts JSON array strings.
 * @param {string|string[]} value Cell value
 * @returns {string[]}
 */
export function splitList(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value.map((v) => `${v}`.trim()).filter(Boolean);
  const str = `${value}`.trim();
  if (str.startsWith('[')) {
    try {
      const arr = JSON.parse(str);
      if (Array.isArray(arr)) return arr.map((v) => `${v}`.trim()).filter(Boolean);
    } catch (e) { /* fall through */ }
  }
  return str.split(/[,;]/).map((v) => v.trim()).filter(Boolean);
}

/**
 * Parses an index date cell: unix seconds, milliseconds, Excel serial or a date string.
 * @param {string|number} value Cell value
 * @returns {Date|null}
 */
export function parseIndexDate(value) {
  if (value === undefined || value === null || value === '') return null;
  const num = Number(value);
  if (Number.isFinite(num)) {
    if (num > 1e11) return new Date(num);
    if (num > 1e8) return new Date(num * 1000);
    if (num > 10000) return new Date(Math.round((num - 25569) * 86400 * 1000));
  }
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * Reads simple key/value configuration rows (two-cell rows) from a block.
 * Keys are lower-cased and hyphenated. Rows that are not two cells are returned untouched.
 * @param {Element} block Block element
 * @returns {{config: object, rest: Element[]}}
 */
export function readKeyValueRows(block) {
  const config = {};
  const rest = [];
  [...block.children].forEach((row) => {
    const cells = [...row.children];
    if (cells.length === 2 && cells[0].textContent.trim() && !cells[0].querySelector('picture, a, h1, h2, h3, h4, h5, h6')) {
      const key = cells[0].textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const [, valueCell] = cells;
      const link = valueCell.querySelector('a[href]');
      config[key] = link && link.textContent.trim() === valueCell.textContent.trim()
        ? link.getAttribute('href')
        : valueCell.textContent.trim();
      config[`${key}-el`] = valueCell;
    } else {
      rest.push(row);
    }
  });
  return { config, rest };
}
