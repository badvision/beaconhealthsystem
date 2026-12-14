/* Node helpers for the link tools (tools/importer/links/*.mjs). */
import fs from 'fs';
import path from 'path';

export const FRAGMENTS = ['/nav', '/footer', '/alert'];

/** Every content/<path>.plain.html as a document path (`/index` → `/`). */
export function listPages(contentDir) {
  const out = [];
  const walk = (dir) => {
    fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => {
      const p = path.join(dir, e.name);
      if (e.isDirectory() || (e.isSymbolicLink() && fs.statSync(p).isDirectory())) walk(p);
      else if (e.name.endsWith('.plain.html')) {
        const rel = `/${path.relative(contentDir, p).slice(0, -'.plain.html'.length).split(path.sep).join('/')}`;
        out.push({ path: rel === '/index' ? '/' : rel, file: p });
      }
    });
  };
  walk(contentDir);
  return out.sort((a, b) => a.path.localeCompare(b.path));
}

/** The hrefs of an HTML string (`&amp;` decoded). */
export function hrefs(html) {
  return [...html.matchAll(/<a\b[^>]*?\shref="([^"]*)"/gi)].map((m) => m[1].replace(/&amp;/g, '&'));
}

export function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return fallback; }
}

export function writeJson(file, data, space = 1) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(data, null, space)}\n`);
}

const decode = (s) => `${s || ''}`.replace(/&#0?39;|&#8217;|&rsquo;/g, "'").replace(/&quot;/g, '"')
  .replace(/&#8211;|&ndash;/g, '–').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&amp;/g, '&');

/**
 * The redirect map as the rewriter reads it ({ finalUrl, status }). A Yext location that moved
 * or was removed lands on its city directory with status 404 (`/in/south-bend?ourl=…`); when the
 * directory itself is a page (directoryStatus 200, checked by resolve-redirects.mjs) it is the
 * target, like on the source. Likewise an old provider page whose redirect ends on the provider
 * search home (providers.…/index.html, status 404) gets the provider search root.
 */
export function redirectsFrom(map) {
  const entries = Object.values(map || {});
  // an old /provider/* page lands on providers.…/index.html (status 404, the provider search is
  // shown): the provider search root, when another old URL proves it a page (/find-a-provider)
  const providersRoot = entries.find((e) => e && e.status === 200
    && /^https:\/\/providers\.beaconhealthsystem\.org\/$/.test(e.finalUrl || ''));
  return Object.fromEntries(Object.entries(map || {})
    .filter(([, e]) => e && (e.finalUrl || e.status))
    .map(([k, e]) => {
      if (e.status === 404 && e.directoryStatus === 200 && e.directoryUrl) {
        return [k, { finalUrl: e.directoryUrl, status: 200 }];
      }
      if (e.status === 404 && providersRoot && /^https:\/\/providers\.beaconhealthsystem\.org\/(index\.html)?$/.test(e.finalUrl || '')) {
        return [k, { finalUrl: providersRoot.finalUrl, status: 200 }];
      }
      return [k, { finalUrl: e.finalUrl || '', status: e.status || 0 }];
    }));
}

/**
 * Taxonomy labels for the rewriter from migration-work/links/taxonomy.json (WordPress REST terms)
 * and, for location types (not in the REST API), the archive titles of the redirect map
 * ("Dining Archives > Beacon Health System" → "Dining").
 */
export function labelsFrom(taxonomy, map = {}) {
  const labels = {};
  Object.entries(map).forEach(([k, e]) => {
    const m = k.match(/^\/news\/location_type\/([^/]+)$/);
    const title = e && (e.title || '').replace(/\s+Archives\b.*$/, '').trim();
    if (m && title && e.status === 200) labels[`location_type:${m[1]}`] = decode(title);
  });
  const kinds = {
    tag: 'tag', category: 'category', author: 'author', 'event-category': 'event-category',
  };
  Object.entries(kinds).forEach(([src, dst]) => {
    Object.entries((taxonomy && taxonomy[src]) || {}).forEach(([s, name]) => {
      if (!labels[`${dst}:${s}`]) labels[`${dst}:${s}`] = decode(name);
    });
  });
  return labels;
}
