/**
 * Resolve the old same-site link targets of the imported content on the live source.
 *
 *   node tools/importer/links/resolve-redirects.mjs <repo> [--limit n] [--delay ms] [--retry-errors]
 *
 * 1. Collects every distinct same-site link target in content/ that is not a migrated page,
 *    document, health library article or rule-mapped view (rewrite.js kinds `unresolved`,
 *    `location`, plus the events archive views and WordPress system URLs), and the /location/*
 *    URLs of the source sitemap.
 * 2. Loads each once with ONE Playwright browser context and ONE page (the source is
 *    bot-protected for curl) and records the final URL and status:
 *    migration-work/links/redirect-map.json { "<mapKey>": { url, finalUrl, status, title } }.
 *    Resumable: keys already resolved are skipped (`--retry-errors` retries status 0).
 * 3. Reads the taxonomy sitemaps and the WordPress REST terms (tags, categories, users,
 *    event categories, location types): migration-work/links/taxonomy.json
 *    { tag|category|author|event-category|location_type: { <slug>: <name> }, urls: { … } }.
 */
import path from 'path';
import { createRequire } from 'module';
import fs from 'fs';
import {
  createRewriter, parseSameSite, mapKey, SITE_ORIGIN,
} from './rewrite.js';
import {
  listPages, hrefs, readJson, writeJson,
} from './common.mjs';

const PW = '/home/node/.excat-marketplaces/excat-marketplace/excat/skills/excat-navigation-orchestrator/scripts/node_modules/';
const args = process.argv.slice(2);
const repo = path.resolve(args[0] || '.');
const opt = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : dflt;
};
const limit = Number(opt('--limit', 1e9));
const delay = Number(opt('--delay', 700));
const retryErrors = args.includes('--retry-errors');
const outDir = path.join(repo, 'migration-work/links');
const mapFile = path.join(outDir, 'redirect-map.json');
const taxFile = path.join(outDir, 'taxonomy.json');

const contentDir = path.join(repo, 'content');
const pages = listPages(contentDir);
const rewriter = createRewriter({ pages: pages.map((p) => p.path) });

/* 1. targets --------------------------------------------------------------------------- */
const targets = new Map(); // key -> source URL
const addTarget = (u) => {
  const key = u.search && (u.pathname === '/' || /\.php$/i.test(u.pathname))
    ? `${mapKey(u.pathname)}${u.search.toLowerCase()}` : mapKey(u.pathname);
  if (!targets.has(key)) targets.set(key, `${SITE_ORIGIN}${u.pathname}${u.search}`);
};
pages.forEach(({ file }) => {
  hrefs(fs.readFileSync(file, 'utf8')).forEach((href) => {
    const r = rewriter.rewrite(href);
    const u = parseSameSite(href);
    if (!u) return;
    if (['unresolved', 'location', 'dead'].includes(r.kind)
      || (r.kind === 'events-view' && !/[?&](ical|outlook-ical)=/.test(u.search))) {
      // events views: path only (their query is kept by the rewrite)
      if (r.kind === 'events-view') addTarget(new URL(u.pathname, SITE_ORIGIN));
      else addTarget(u);
    }
  });
});

const map = readJson(mapFile, {});
const save = () => writeJson(mapFile, Object.fromEntries(Object.entries(map).sort()));

const require = createRequire(PW);
const { chromium } = require('playwright');
const browser = await chromium.launch({ args: ['--disable-blink-features=AutomationControlled'] });
const context = await browser.newContext({
  userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  viewport: { width: 1280, height: 800 },
});
// documents and media are not needed to find the final URL
await context.route('**/*', (route) => {
  const type = route.request().resourceType();
  if (['image', 'media', 'font', 'stylesheet'].includes(type)) return route.abort();
  return route.continue();
});
const page = await context.newPage();
const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });

async function load(url) {
  try {
    const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    // client-side / meta refresh redirects settle shortly after DOMContentLoaded
    await sleep(400);
    const finalUrl = page.url();
    const title = await page.title().catch(() => '');
    const h1 = await page.evaluate(() => (document.querySelector('h1') || {}).textContent || '').catch(() => '');
    return {
      url, finalUrl, status: resp ? resp.status() : 0, title: title.trim(), h1: h1.replace(/\s+/g, ' ').trim(),
    };
  } catch (e) {
    return {
      url, finalUrl: page.url() !== 'about:blank' ? page.url() : '', status: 0, error: e.message.split('\n')[0],
    };
  }
}

async function text(url) {
  try {
    const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    return resp && resp.ok() ? await resp.text() : '';
  } catch (e) {
    return '';
  }
}

/* sitemap: /location/* (Yext redirects) and the taxonomy archives ------------------------- */
const taxonomy = readJson(taxFile, {});
if (!taxonomy.urls) {
  const index = await text(`${SITE_ORIGIN}/sitemap_index.xml`);
  const sitemaps = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  taxonomy.sitemaps = sitemaps;
  taxonomy.urls = {};
  const wanted = sitemaps.filter((s) => /(category|post_tag|author|location_type|tribe_events_cat|location)-sitemap\d*\.xml$/.test(s));
  for (const s of wanted) {
    const xml = await text(s);
    const name = s.split('/').pop().replace(/-sitemap\d*\.xml$/, '');
    taxonomy.urls[name] = [...(taxonomy.urls[name] || []), ...[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])];
    await sleep(delay);
  }
  writeJson(taxFile, taxonomy);
}
[...(taxonomy.urls.location || []), ...(taxonomy.urls.location_type || []), ...(taxonomy.urls.tribe_events_cat || [])].forEach((u) => { try { addTarget(new URL(u)); } catch (e) { /* skip */ } });

/* WordPress REST terms (slug -> name) ------------------------------------------------------ */
const REST = {
  tag: '/wp-json/wp/v2/tags',
  category: '/wp-json/wp/v2/categories',
  author: '/wp-json/wp/v2/users',
  'event-category': '/wp-json/wp/v2/tribe_events_cat',
  location_type: '/wp-json/wp/v2/location_type',
};
for (const [kind, endpoint] of Object.entries(REST)) {
  if (taxonomy[kind]) continue;
  const terms = {};
  for (let n = 1; n < 60; n += 1) {
    const body = await text(`${SITE_ORIGIN}${endpoint}?per_page=100&page=${n}&_fields=slug,name,link,count`);
    let list = [];
    try { list = JSON.parse(body); } catch (e) { list = []; }
    if (!Array.isArray(list) || !list.length) break;
    list.forEach((t) => { if (t && t.slug) terms[t.slug] = t.name; });
    if (list.length < 100) break;
    await sleep(delay);
  }
  taxonomy[kind] = terms;
  writeJson(taxFile, taxonomy);
  console.log(JSON.stringify({ terms: kind, count: Object.keys(terms).length }));
}

/* 2. resolve --------------------------------------------------------------------------------- */
const todo = [...targets.entries()]
  .filter(([key]) => !map[key] || (retryErrors && !map[key].status))
  .slice(0, limit);
console.log(JSON.stringify({ targets: targets.size, resolved: Object.keys(map).length, todo: todo.length }));
let n = 0;
for (const [key, url] of todo) {
  map[key] = await load(url);
  n += 1;
  if (n % 10 === 0) {
    save();
    console.log(JSON.stringify({ done: n, of: todo.length, last: key, status: map[key].status }));
  }
  await sleep(delay);
}
save();

/* Yext 404s: a moved/removed location lands on its city directory (`/in/south-bend?ourl=…`, status
   404 for the old page). Check the directory itself; gen-links uses it when it is a real page. */
const yextMisses = Object.values(map).filter((e) => e.status === 404 && /^https:\/\/locations\./.test(e.finalUrl || '')
  && /[?&]ourl=/.test(e.finalUrl) && !e.directoryStatus);
for (const e of yextMisses) {
  const u = new URL(e.finalUrl);
  const dir = await load(`${u.origin}${u.pathname}`);
  e.directoryUrl = dir.finalUrl;
  e.directoryStatus = dir.status;
  await sleep(delay);
}
if (yextMisses.length) save();
console.log(JSON.stringify({ yextDirectories: yextMisses.length }));
await browser.close();

const summary = {};
Object.values(map).forEach((e) => {
  let host = '';
  try { host = new URL(e.finalUrl).hostname; } catch (err) { host = 'none'; }
  const k = `${e.status || 'error'} ${host}`;
  summary[k] = (summary[k] || 0) + 1;
});
console.log(JSON.stringify({ total: Object.keys(map).length, summary }));
