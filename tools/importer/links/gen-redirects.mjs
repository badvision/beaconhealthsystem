/**
 * EDS redirects sheet (https://www.aem.live/docs/redirects): content/redirects.json, single sheet,
 * columns Source / Destination.
 *
 *   node tools/importer/links/gen-redirects.mjs <repo>
 *
 * Rows (Source is a site-relative path without query; Destination relative or absolute):
 *  1. trailing-slash URL of every migrated page → the page (docs/davidsmodel rule #7: remove the
 *     trailing slashes and 301 the old URLs from the redirects sheet); also an imported source
 *     path the importer renamed (e.g. /news/portfolio_page/);
 *  2. old URLs of the redirect map (resolved on the live source) whose final target is a migrated
 *     page (relative destination) or another site (absolute destination, e.g. /location/* → Yext,
 *     /foundation → foundation.beaconhealthsystem.org);
 *  3. news taxonomy archives (/news/tag|category|author/<slug>/, source sitemap) → filtered /news
 *     views; /news/location_type/<slug>/ → the Yext location search; events category archives →
 *     /events?category=…
 * Each old URL gets both forms (with and without the trailing slash). A Source never equals a
 * migrated page (redirects take precedence over content) and a Destination is never a Source.
 * Dead (4xx/5xx) or unmigrated targets get no row.
 */
import fs from 'fs';
import path from 'path';
import {
  createRewriter, pagePath, mapKey, SITE_ORIGIN, isSiteHost,
} from './rewrite.js';
import {
  listPages, readJson, writeJson, labelsFrom, redirectsFrom,
} from './common.mjs';

const repo = path.resolve(process.argv[2] || '.');
const contentDir = path.join(repo, 'content');
const linksDir = path.join(repo, 'migration-work/links');
const NOT_PAGES = ['/nav', '/footer'];
const pages = listPages(contentDir).map((p) => p.path).filter((p) => !NOT_PAGES.includes(p));
const pageSet = new Set(pages);
const map = readJson(path.join(linksDir, 'redirect-map.json'), {});
const taxonomy = readJson(path.join(linksDir, 'taxonomy.json'), {});
const labels = labelsFrom(taxonomy, map);
const redirects = redirectsFrom(map);
const rewriter = createRewriter({ pages, redirects, labels });

const rows = new Map(); // Source -> { Destination, why }
const skipped = {};
const skip = (why) => { skipped[why] = (skipped[why] || 0) + 1; };

function add(source, destination, why) {
  if (!source || !destination || source === '/' || /[?#]/.test(source)) return skip('bad source');
  if (pageSet.has(source)) return skip('source is a migrated page');
  if (source === destination) return skip('self');
  if (rows.has(source)) return skip('duplicate');
  rows.set(source, { Destination: destination, why });
  return true;
}
/** Both forms of an old path (with and without the trailing slash). */
function addBoth(oldPath, destination, why) {
  const bare = oldPath.replace(/\/+$/, '');
  if (!bare) return;
  add(bare, destination, why);
  add(`${bare}/`, destination, why);
}

/* 1. trailing slashes + renamed source paths */
pages.filter((p) => p !== '/').forEach((p) => add(`${p}/`, p, 'trailing slash'));
fs.readdirSync(path.join(repo, 'tools/importer')).filter((f) => /^urls-[a-z-]+\.txt$/.test(f)).forEach((f) => {
  fs.readFileSync(path.join(repo, 'tools/importer', f), 'utf8').split('\n').filter(Boolean).forEach((u) => {
    let p;
    try { p = decodeURI(new URL(u.trim()).pathname); } catch (e) { return; }
    const target = pagePath(p);
    if (pageSet.has(target) && mapKey(p) !== target) addBoth(p.toLowerCase(), target, 'renamed by import');
  });
});

/* 2. redirect map */
Object.entries(map).forEach(([key, e]) => {
  if (/[?]/.test(key) || /\s/.test(key) || !key.startsWith('/')) return skip('map key with query/space');
  const final = redirects[key];
  if (!final || !final.status || final.status >= 400) return skip('dead on source');
  const r = rewriter.rewrite(`${SITE_ORIGIN}${key}/`);
  if (['page', 'news-view', 'events-view', 'location-search'].includes(r.kind)) return addBoth(key, r.href, `redirect map (${r.kind})`);
  if (r.kind === 'redirect-external') {
    let host = '';
    try { host = new URL(r.href).hostname; } catch (err) { return skip('bad final URL'); }
    if (!isSiteHost(host)) return addBoth(key, r.href, 'redirect map (external)');
  }
  return skip(`not migrated (${r.kind})`);
});

/* 3. taxonomy archives */
const urls = taxonomy.urls || {};
['category', 'post_tag', 'author', 'location_type', 'tribe_events_cat'].forEach((name) => {
  (urls[name] || []).forEach((u) => {
    let p;
    try { p = new URL(u).pathname; } catch (e) { return; }
    const r = rewriter.rewrite(u);
    if (['news-view', 'events-view', 'location-search'].includes(r.kind)) addBoth(p.toLowerCase(), r.href, `taxonomy (${name})`);
    else skip(`taxonomy not mapped (${name})`);
  });
});

/* consistency: no destination is itself a source (no chains) */
const data = [...rows.entries()].map(([Source, v]) => ({ Source, Destination: v.Destination }));
const chains = data.filter((d) => !/^https?:/.test(d.Destination) && rows.has(d.Destination.split(/[?#]/)[0]));
if (chains.length) {
  console.error(JSON.stringify({ chains: chains.slice(0, 10) }));
  process.exit(1);
}
const why = {};
rows.forEach((v) => { why[v.why] = (why[v.why] || 0) + 1; });
writeJson(path.join(contentDir, 'redirects.json'), {
  total: data.length, offset: 0, limit: data.length, data, ':type': 'sheet',
}, 2);
console.log(JSON.stringify({ rows: data.length, byRule: why, skipped }, null, 1));
