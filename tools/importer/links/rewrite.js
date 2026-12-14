/**
 * Beacon link rewriting (shared by the beacon-links import transformer, the nav/footer
 * fragment rewrite, the redirects sheet generator and the link report). DOM-free, Node-testable.
 *
 * A same-site link (www.beaconhealthsystem.org, beaconhealthsystem.org, http or https, or a
 * relative link) is resolved like this:
 *  1. documents (wp-content uploads, files with a document/media extension) stay absolute on
 *     the source (user decision: documents are not migrated);
 *  2. a migrated page (content/<path>.plain.html) becomes a site-relative path without a
 *     trailing slash (`/` for the home page; query and hash kept; `/index` never appears);
 *  3. an old URL that the live source redirects (redirect map, resolved with Playwright) is
 *     resolved through its final URL: to a migrated page (2), to the external target (e.g.
 *     the Yext location pages), or kept absolute on the source when it is dead;
 *  4. news taxonomy archives (/news/tag|category|author/<slug>/) become the filtered news view
 *     (`/news?tag=…` / `?category=…` / `?author=…`, news-filter urlSync; the value is the slug of
 *     the term name, which news-filter compares); /news/location_type/<slug>/ (archives of the
 *     old location posts, now Yext) become the Yext location search for the type;
 *  5. events archive views (/events/category/<slug>/, /events/list/, /events/month/, …)
 *     become the events view (`/events?category=…`, legacy tribe params kept: event-filter
 *     maps them); iCal exports stay on the source;
 *  6. /location/<slug> redirects to Yext (absolute, from the redirect map) or stays;
 *  7. /library/* and /es/libreria/* (health library, phase 2) stay absolute on the source;
 *  8. anything else stays absolute on the source and is reported (`unresolved`).
 * Other hosts (providers., locations., search., … and every external site) are untouched.
 */

export const SITE_ORIGIN = 'https://www.beaconhealthsystem.org';
export const SITE_HOSTS = ['www.beaconhealthsystem.org', 'beaconhealthsystem.org'];

const DOC_EXT = /\.(pdf|docx?|xlsx?|pptx?|csv|zip|rtf|txt|ics|jpe?g|png|gif|svg|webp|bmp|tiff?|mp4|m4v|mov|webm|mp3|wav|ogg)$/i;
// the site's location finder (Yext Answers, the header "Locations" link)
export const LOCATION_SEARCH = 'https://search.beaconhealthsystem.org/Locations.html';
const NEWS_TAXONOMY = /^\/news\/(tag|category|author|location_type)\/(.+)$/;
const EVENTS_CATEGORY = /^\/events\/category\/(.+)$/;
const EVENTS_VIEWS = /^\/events\/((list|month|day|week|photo|map|summary|today|upcoming|past|page)(\/.*)?|\d{4}-\d{2}(-\d{2})?)$/;
const EVENT_VIEW_WORDS = new Set(['list', 'month', 'day', 'week', 'photo', 'map', 'summary', 'today', 'upcoming', 'past', 'page', 'feed']);
// health library (phase 2, not migrated): /library/*, /es/libreria/*, /es/library/*
const LIBRARY = /^\/(library|es\/libreria|es\/library)(\/|$)/;
const ICAL_PARAMS = /(^|&)(ical|outlook-ical)=/;

/** Same as helix-importer FileUtils.sanitizeFilename (the importer's page path segments). */
export function sanitizeSegment(name) {
  if (!name) return '';
  let s = name;
  try { s = decodeURIComponent(name); } catch (e) { /* keep as is */ }
  return s.toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Slug of a label, as scripts/news.js compares facet values. */
export function slug(value) {
  return `${value || ''}`.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Longest document name (path segment) the content upload accepts. */
export const MAX_SEGMENT = 100;

/**
 * A sanitized path segment cut to MAX_SEGMENT characters at the last whole word (hyphen), so
 * long WordPress slugs get a readable, stable name (user decision 2026-12-14; the old URLs
 * redirect to it).
 */
export function limitSegment(seg) {
  if (!seg || seg.length <= MAX_SEGMENT) return seg;
  const cut = seg.slice(0, MAX_SEGMENT + 1);
  const i = cut.lastIndexOf('-');
  return (i > 0 ? cut.slice(0, i) : seg.slice(0, MAX_SEGMENT)).replace(/-+$/, '');
}

/** Applies limitSegment to every segment of a document path (`/news/…/<slug>`). */
export function limitPath(path) {
  return `${path || ''}`.split('/').map(limitSegment).join('/');
}

/**
 * The document path the importer gives a source path: sanitized segments (each at most
 * MAX_SEGMENT characters), no trailing slash, no .html; the home page is `/` (written as /index).
 */
export function pagePath(pathname) {
  const p = `${pathname || ''}`.replace(/\.html?$/i, '');
  const segs = p.split('/').filter(Boolean).map(sanitizeSegment).filter(Boolean)
    .map(limitSegment);
  const out = `/${segs.join('/')}`;
  return out === '/index' ? '/' : out;
}

/** Redirect-map key of a source path: decoded, lower case, no trailing slash (`/` for home). */
export function mapKey(pathname) {
  let p = `${pathname || '/'}`;
  try { p = decodeURI(p); } catch (e) { /* keep */ }
  p = p.toLowerCase().replace(/\/+$/, '');
  return p || '/';
}

export function isSiteHost(host) {
  return SITE_HOSTS.includes(`${host || ''}`.toLowerCase());
}

/** Parses an href relative to `base`; returns null for non-http(s) links (mailto:, tel:, #…). */
export function parseSameSite(href, base = `${SITE_ORIGIN}/`) {
  const raw = `${href || ''}`.trim();
  if (!raw || raw.startsWith('#')) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw) && !/^https?:/i.test(raw)) return null;
  let u;
  try { u = new URL(raw, base); } catch (e) { return null; }
  if (!/^https?:$/.test(u.protocol) || !isSiteHost(u.hostname)) return null;
  return u;
}

const sourceUrl = (u) => `${SITE_ORIGIN}${u.pathname}${u.search}${u.hash}`;
const relative = (path, search, hash) => `${path}${search || ''}${hash || ''}`;

/** A query string without analytics params (`_ga`, `utm_*`, `gclid`, `fbclid`). */
function withoutTracking(search) {
  const params = new URLSearchParams(search || '');
  [...params.keys()].forEach((k) => { if (/^(_ga|_gl|utm_.*|gclid|fbclid|mc_[ce]id)$/i.test(k)) params.delete(k); });
  const s = params.toString();
  return s ? `?${s}` : '';
}

function query(params) {
  const s = new URLSearchParams(params).toString();
  return s ? `?${s}` : '';
}

/** Index (array or Set) of migrated page paths → Set of normalized paths. */
function toPageSet(pages) {
  const set = new Set();
  [...(pages || [])].forEach((p) => set.add(pagePath(p)));
  return set;
}

/**
 * @param {object} opts
 * @param {string[]|Set<string>} opts.pages migrated page paths (`/`, `/about-us`, …)
 * @param {Object<string,{finalUrl:string,status:number,title?:string}>} [opts.redirects]
 *   redirect map keyed by mapKey(old path)
 * @param {Object<string,string>} [opts.labels] taxonomy labels keyed `<kind>:<wp-slug>`
 *   (e.g. `tag:childrens-hospital` → `Children's Hospital`, `event-category:child-birth-classes`
 *   → `ChildBirth Classes`); the filter value is slug(label)
 */
export function createRewriter({ pages, redirects = {}, labels = {} } = {}) {
  const pageSet = toPageSet(pages);

  const filterValue = (kind, wpSlug) => {
    const label = labels[`${kind}:${wpSlug}`];
    return label ? slug(label) : wpSlug;
  };

  const migrated = (pathname) => {
    const p = pagePath(pathname);
    return pageSet.has(p) ? p : null;
  };

  /** Rules 4–5 on a same-site URL; null when the path is not a taxonomy/events view. */
  function viewRule(u) {
    const p = u.pathname.replace(/\/+$/, '');
    const news = p.match(NEWS_TAXONOMY);
    if (news) {
      const [, tax] = news;
      const parts = news[2].split('/').filter(Boolean);
      const pageAt = parts.indexOf('page');
      const slugs = pageAt >= 0 ? parts.slice(0, pageAt) : parts;
      const wpSlug = slugs[slugs.length - 1];
      if (!wpSlug) return null;
      if (tax === 'location_type') {
        // location-type archives listed /location/* posts (now Yext): the Yext location search
        const label = labels[`location_type:${wpSlug}`] || wpSlug.replace(/-/g, ' ');
        return { kind: 'location-search', href: `${LOCATION_SEARCH}?${new URLSearchParams({ query: label })}` };
      }
      return { kind: 'news-view', href: `/news${query({ [tax]: filterValue(tax, wpSlug) })}` };
    }
    if (ICAL_PARAMS.test(u.search.slice(1))) return null;
    const cat = p.match(EVENTS_CATEGORY);
    if (cat) {
      const parts = cat[1].split('/').filter(Boolean);
      const cut = parts.findIndex((s) => EVENT_VIEW_WORDS.has(s) || /^\d{4}-\d{2}(-\d{2})?$/.test(s));
      const slugs = cut >= 0 ? parts.slice(0, cut) : parts;
      const wpSlug = slugs[slugs.length - 1];
      if (!wpSlug) return null;
      const params = new URLSearchParams(u.search);
      params.delete('tribe_eventcategory');
      params.delete('tribe-events-cat');
      const rest = params.toString();
      return {
        kind: 'events-view',
        href: `/events?${new URLSearchParams({ category: filterValue('event-category', wpSlug) }).toString()}${rest ? `&${rest}` : ''}${u.hash}`,
      };
    }
    if (EVENTS_VIEWS.test(p)) {
      return { kind: 'events-view', href: relative('/events', u.search, u.hash) };
    }
    return null;
  }

  /**
   * @param {string} href
   * @param {string} [base] page URL relative links resolve against
   * @returns {{href: string, kind: string, changed: boolean}}
   *   kind: `other` (not same-site: untouched), `page`, `news-view`, `events-view`,
   *   `location-search`, `redirect-external`, `document`, `library`, `location` (no known Yext
   *   target), `dead`, `unresolved`
   */
  function rewrite(href, base) {
    const u = parseSameSite(href, base);
    if (!u) return { href, kind: 'other', changed: false };
    const done = (kind, out) => ({ href: out, kind, changed: out !== href });

    if (DOC_EXT.test(u.pathname) || /^\/wp-(content|includes)\//i.test(u.pathname)) {
      return done('document', sourceUrl(u));
    }
    const page = migrated(u.pathname);
    if (page) return done('page', relative(page, u.search, u.hash));

    const view = viewRule(u);
    if (view) return done(view.kind, view.href);

    const key = mapKey(u.pathname);
    const entry = redirects[key] || (u.search && redirects[`${key}${u.search.toLowerCase()}`]);
    if (entry && entry.finalUrl) {
      let f;
      try { f = new URL(entry.finalUrl); } catch (e) { f = null; }
      const ok = Number(entry.status) > 0 && Number(entry.status) < 400;
      if (f && ok && !isSiteHost(f.hostname)) return done('redirect-external', f.href);
      if (f && ok) {
        const search = withoutTracking(f.search) || u.search;
        const hash = u.hash || f.hash;
        // WordPress attachment pages redirect to the file itself
        if (DOC_EXT.test(f.pathname) || /^\/wp-(content|includes)\//i.test(f.pathname)) {
          return done('document', `${SITE_ORIGIN}${f.pathname}${search}${hash}`);
        }
        const finalPage = migrated(f.pathname);
        if (finalPage) return done('page', relative(finalPage, search, hash));
        const finalView = viewRule(new URL(`${f.pathname}${search}${hash}`, SITE_ORIGIN));
        if (finalView) return done(finalView.kind, finalView.href);
      }
      if (!ok) {
        if (LIBRARY.test(key)) return done('library', sourceUrl(u));
        // status 0: the source could not be loaded (network error), not known to be dead
        return done(Number(entry.status) > 0 ? 'dead' : 'unresolved', sourceUrl(u));
      }
    }
    if (LIBRARY.test(key)) return done('library', sourceUrl(u));
    if (/^\/location\//.test(key)) return done('location', sourceUrl(u));
    return done('unresolved', sourceUrl(u));
  }

  return { rewrite, isMigrated: (p) => Boolean(migrated(p)), pagePath };
}

/** Rewrites every `href="…"` of an HTML string (nav/footer fragments). */
export function rewriteHtml(html, rewriter, base) {
  const stats = {};
  const out = html.replace(/(<a\b[^>]*?\shref=")([^"]*)(")/gi, (m, pre, value, post) => {
    const href = value.replace(/&amp;/g, '&');
    const r = rewriter.rewrite(href, base);
    stats[r.kind] = (stats[r.kind] || 0) + (r.changed ? 1 : 0);
    if (!r.changed) return m;
    stats.changed = (stats.changed || 0) + 1;
    return `${pre}${r.href.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}${post}`;
  });
  return { html: out, stats };
}
