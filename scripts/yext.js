/**
 * Minimal Yext Answers (Search) REST client. No SDK, no third-party scripts.
 * All credentials come from authored block content; nothing is hardcoded here.
 */

export const YEXT_DEFAULTS = {
  endpoint: 'https://liveapi.yext.com/v2/accounts/me/answers',
  version: 'PRODUCTION',
  locale: 'en',
  apiVersion: '20190101',
};

/**
 * Normalizes block config (from readKeyValueRows) into Yext settings.
 * Accepts keys: api-key, experience-key, vertical-key, locale, version, endpoint, limit.
 * @param {object} config Key/value config
 * @param {object} [defaults] Block-specific defaults
 * @returns {object}
 */
export function yextSettings(config = {}, defaults = {}) {
  const pick = (...keys) => keys.map((k) => config[k]).find((v) => v !== undefined && v !== '');
  return {
    ...YEXT_DEFAULTS,
    ...defaults,
    ...Object.fromEntries(Object.entries({
      apiKey: pick('api-key', 'apikey', 'key'),
      experienceKey: pick('experience-key', 'experiencekey', 'experience'),
      verticalKey: pick('vertical-key', 'verticalkey', 'vertical'),
      locale: pick('locale'),
      version: pick('version'),
      endpoint: pick('endpoint'),
      limit: pick('limit'),
    }).filter(([, v]) => v !== undefined)),
  };
}

/**
 * Runs a Yext Answers query. Uses the vertical endpoint when a verticalKey is set,
 * otherwise the universal endpoint.
 * @param {object} settings From yextSettings()
 * @param {string} input Query text (may be empty for vertical "browse" queries)
 * @param {object} [extra] Extra query params (offset, filters, location...)
 * @returns {Promise<{results: object[], modules: object[], total: number, raw: object}>}
 */
export async function yextQuery(settings, input = '', extra = {}) {
  if (!settings || !settings.apiKey || !settings.experienceKey) {
    throw new Error('yext: apiKey and experienceKey are required');
  }
  const base = settings.endpoint.replace(/\/$/, '');
  const path = settings.verticalKey ? '/vertical/query' : '/query';
  const url = new URL(`${base}${path}`);
  const params = {
    api_key: settings.apiKey,
    experienceKey: settings.experienceKey,
    v: settings.apiVersion,
    version: settings.version,
    locale: settings.locale,
    input,
    ...(settings.verticalKey ? { verticalKey: settings.verticalKey } : {}),
    ...(settings.limit ? { limit: settings.limit } : {}),
    ...extra,
  };
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  });
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`yext: ${resp.status}`);
  const raw = await resp.json();
  const response = raw.response || {};
  const modules = Array.isArray(response.modules) ? response.modules : [];
  const results = Array.isArray(response.results)
    ? response.results
    : modules.flatMap((m) => (m.results || [])
      .map((r) => ({ ...r, verticalKey: m.verticalConfigId })));
  const total = Number.isFinite(response.resultsCount) ? response.resultsCount : results.length;
  return {
    results, modules, total, raw,
  };
}

/**
 * Formats a Yext address object as display lines.
 * @param {object} address Yext address
 * @returns {string[]}
 */
export function formatAddress(address) {
  if (!address) return [];
  const line1 = [address.line1, address.line2].filter(Boolean).join(', ');
  const cityLine = [address.city, [address.region, address.postalCode].filter(Boolean).join(' ')]
    .filter(Boolean).join(', ');
  return [line1, cityLine].filter(Boolean);
}

/**
 * Picks the best link for a Yext entity.
 * @param {object} data Entity data
 * @returns {string}
 */
export function entityUrl(data = {}) {
  return data.landingPageUrl || data.websiteUrl?.url || data.c_pagesURL || data.website || '';
}

/**
 * Display title of a Yext Answers result.
 * @param {object} data Result `data`
 * @returns {string}
 */
export function resultTitle(data = {}) {
  return data.name || data.question || data.title || '';
}

/**
 * Plain-text snippet of a Yext Answers result (highlighted snippet first), max 240 chars.
 * @param {object} result Yext result
 * @returns {string}
 */
export function resultSnippet(result = {}) {
  const data = result.data || {};
  const fields = result.highlightedFields || {};
  const hl = fields.s_snippet?.value || fields.description?.value;
  const text = hl || data.s_snippet || data.description || data.answer || data.richTextDescription || '';
  const plain = `${text}`.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return plain.length > 240 ? `${plain.slice(0, 237)}...` : plain;
}

/**
 * Link of a Yext Answers result.
 * @param {object} data Result `data`
 * @returns {string}
 */
export function resultUrl(data = {}) {
  return entityUrl(data) || data.c_url || data.url || '';
}
