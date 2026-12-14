/**
 * Wiring sheet generator (Wire Blocks Phase C, docs/wiring.md).
 *
 * Builds `content/config/wiring.json` (DA sheet `config/wiring`, Helix multi-sheet `wires` +
 * `bindings`) from the import results: every page report's `wiring` slots (written by the
 * beacon-wiring transformer) plus the imported content (sections, metadata, embeds).
 *
 *   node tools/importer/wiring/gen-wiring.mjs <repo> [--reports dir] [--content dir] [--out file]
 *
 * Bindings are kept SMALL (the sheet loads on every page): per blockId a greedy pass picks
 * template rows (`template: a, b`) and path-glob rows (`/venue/*`) that serve the most pages,
 * then the pages they do not serve exactly get a page row (their own config) or a cancel row
 * (`placement: off`), following the runtime's "most specific row wins" rule. The result is
 * verified page by page with the runtime matcher itself (scripts/block-bus.js).
 *
 * Wires are global (`page: *`): location, consent → every embed id the content needs, and
 * the filter ↔ list pairs. A wire whose blocks are not on a page does nothing there.
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  pageBindings, resolveMetaValues, normalizePagePath, rowSpecificity, isCancelRow,
} from '../../../scripts/block-bus.js';
import { embedCategory } from '../../../scripts/consent.js';
import { limitPath } from '../links/rewrite.js';

export const BINDING_COLUMNS = ['page', 'template', 'blockId', 'placement', 'section', 'classes'];
export const WIRE_COLUMNS = ['page', 'template', 'sourceBlock', 'sourcePort', 'targetBlock', 'targetPort', 'transform', 'urlSync'];
/** Config values that equal the page metadata of the same name become `{meta:<name>}`. */
export const META_KEYS = ['venue', 'organizer', 'series', 'category'];
/** Sheet order of general rows: filters before the lists they share a section with. */
const NAME_ORDER = ['search-box', 'news-filter', 'event-filter', 'article-list', 'event-list', 'newsletter-signup'];

/* ------------------------------------------------------------------ *
 * Content parsing (plain.html as written by the importer)            *
 * ------------------------------------------------------------------ */

function decode(s) {
  return String(s || '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}
const text = (html) => decode(String(html || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const styleToken = (s) => s.trim().toLowerCase().replace(/[^0-9a-z]+/g, '-').replace(/^-+|-+$/g, '');

/** Top-level `<div>` sections of a plain.html document (raw HTML of each). */
export function splitSections(html) {
  const out = [];
  const re = /<(\/?)div\b[^>]*>/gi;
  let depth = 0;
  let start = -1;
  let m;
  // eslint-disable-next-line no-cond-assign
  while ((m = re.exec(html))) {
    if (!m[1]) {
      if (depth === 0) start = m.index;
      depth += 1;
    } else {
      depth -= 1;
      if (depth === 0 && start >= 0) {
        out.push(html.slice(start, re.lastIndex));
        start = -1;
      }
    }
  }
  return out;
}

/** Blocks (`<div class="name …">` children of a section) in document order. */
export function sectionBlocks(sectionHtml) {
  const inner = sectionHtml.replace(/^<div[^>]*>/i, '').replace(/<\/div>$/i, '');
  return splitSections(inner)
    .map((b) => {
      const m = b.match(/^<div class="([^"]+)"/);
      if (!m) return null;
      const [name, ...classes] = m[1].trim().split(/\s+/);
      return { name, classes, html: b };
    })
    .filter(Boolean);
}

/** Key/value rows of a key/value block (`metadata`, `section-metadata`). */
function keyValues(blockHtml) {
  const inner = blockHtml.replace(/^<div[^>]*>/i, '').replace(/<\/div>$/i, '');
  const values = {};
  splitSections(inner).forEach((row) => {
    const cells = splitSections(row.replace(/^<div[^>]*>/i, '').replace(/<\/div>$/i, ''));
    // keys as Helix names the <meta> tags: lower case, non-alphanumerics → '-'
    if (cells.length >= 2) values[styleToken(text(cells[0]))] = text(cells[1]);
  });
  return values;
}

/**
 * Parsed page: sections (`styles`, `blocks`, `isMeta`) and metadata (lower-case keys).
 * @param {string} html plain.html
 */
export function parsePage(html) {
  const meta = {};
  const sections = splitSections(html).map((s) => {
    const blocks = sectionBlocks(s);
    const sm = blocks.find((b) => b.name === 'section-metadata');
    const styles = sm ? (keyValues(sm.html).style || '').split(',').map(styleToken).filter(Boolean) : [];
    const md = blocks.find((b) => b.name === 'metadata');
    if (md) Object.assign(meta, keyValues(md.html));
    const content = blocks.filter((b) => !['metadata', 'section-metadata'].includes(b.name));
    const isMeta = !!md && !content.length && !text(s.replace(/<div class="(section-)?metadata">[\s\S]*$/, ''));
    return { styles, blocks: content, isMeta };
  });
  return { sections, meta };
}

/* ------------------------------------------------------------------ *
 * Placement                                                           *
 * ------------------------------------------------------------------ */

/**
 * Most robust placement for a new section that goes after section `at` (-1 = first):
 * `before:pale-blue` (above "Related Information") when that is the next section, `end`
 * after the last content section, else an anchor on a style that first occurs right after /
 * right before, else the index (`insertAfter` form).
 */
export function placementFor(sections, at) {
  if (at < 0) return 'start';
  const firstWith = (style) => sections.findIndex((s) => s.styles.includes(style));
  const next = sections[at + 1];
  if (next && next.styles.includes('pale-blue') && firstWith('pale-blue') === at + 1) return 'before:pale-blue';
  const rest = sections.slice(at + 1);
  if (!rest.length || rest.every((s) => s.isMeta)) return 'end';
  const nextStyle = next && next.styles.find((s) => firstWith(s) === at + 1);
  if (nextStyle) return `before:${nextStyle}`;
  const here = sections[at];
  const hereStyle = here && here.styles.find((s) => firstWith(s) === at);
  if (hereStyle) return `after:${hereStyle}`;
  return String(at);
}

/* ------------------------------------------------------------------ *
 * Desired rows per page                                               *
 * ------------------------------------------------------------------ */

/** Page path from a report path (`venue/x` → `/venue/x`, `index` → `/`). */
export function pagePath(reportPath) {
  return normalizePagePath(`/${String(reportPath || '').replace(/^\/+/, '')}`);
}

/** `{meta:<key>}` for config values equal to the page's metadata value. */
export function metaize(config, meta) {
  const out = {};
  Object.entries(config || {}).forEach(([k, v]) => {
    const key = k.toLowerCase();
    out[k] = META_KEYS.includes(key) && meta[key] && meta[key] === v ? `{meta:${key}}` : v;
  });
  return out;
}

/**
 * The binding rows a page needs, in slot order, with ids `<name>-<n>` per page.
 * @param {{wiring: object[]}} report page report
 * @param {{sections: object[], meta: object}} page parsed content
 */
export function desiredRows(report, page) {
  const counts = {};
  const rows = [];
  (report.wiring || []).forEach((slot) => {
    const placement = placementFor(page.sections, slot.at);
    (slot.blocks || []).forEach((b) => {
      counts[b.name] = (counts[b.name] || 0) + 1;
      rows.push({
        blockId: `${b.name}-${counts[b.name]}`,
        placement,
        section: slot.style || '',
        classes: b.classes || '',
        ...metaize(b.config, page.meta),
      });
    });
  });
  return rows;
}

/* ------------------------------------------------------------------ *
 * Compression                                                         *
 * ------------------------------------------------------------------ */

const contentKey = (row) => JSON.stringify(Object.keys(row).filter((k) => !['page', 'template', 'blockId'].includes(k))
  .sort().map((k) => [k, row[k]]));

function prefixOf(p) {
  const m = p.match(/^(\/[^/]+)\/./);
  return m ? `${m[1]}/*` : null;
}

/**
 * Compress desired rows into general + exception rows.
 * @param {{path: string, template: string, rows: object[]}[]} pages every page of the site
 * @returns {object[]} binding rows (sheet order)
 */
export function compressBindings(pages) {
  const ids = [...new Set(pages.flatMap((p) => p.rows.map((r) => r.blockId)))];
  const rank = (id) => {
    const name = id.replace(/-\d+$/, '');
    const i = NAME_ORDER.indexOf(name);
    return (i < 0 ? NAME_ORDER.length : i) * 1000 + Number(id.match(/-(\d+)$/)?.[1] || 0);
  };
  ids.sort((a, b) => rank(a) - rank(b));
  const general = [];
  const exceptions = [];

  ids.forEach((blockId) => {
    const desired = new Map(); // path -> row
    pages.forEach((p) => {
      const row = p.rows.find((r) => r.blockId === blockId);
      if (row) desired.set(p.path, row);
    });
    const byKey = new Map(); // contentKey -> sample row
    desired.forEach((row) => { const k = contentKey(row); if (!byKey.has(k)) byKey.set(k, row); });
    const templates = new Map();
    const prefixes = new Map();
    pages.forEach((p) => {
      if (p.template) (templates.get(p.template) || templates.set(p.template, []).get(p.template)).push(p);
      const pre = prefixOf(p.path);
      if (pre) (prefixes.get(pre) || prefixes.set(pre, []).get(pre)).push(p);
    });
    // effective general row per page: { spec, key }
    const effective = new Map();
    const chosen = []; // { kind, group, key, row }
    const OFF = '__off__'; // a glob cancel row (placement off)
    const ok = (p, eff) => {
      const want = desired.get(p.path);
      if (!eff || eff.key === OFF) return !want;
      return !!want && eff.key === contentKey(want);
    };
    for (let guard = 0; guard < 200; guard += 1) {
      let best = null;
      const candidates = [...byKey.entries(), [OFF, null]];
      candidates.forEach(([key, sample]) => {
        const consider = (kind, group, members) => {
          const spec = kind === 'glob' ? rowSpecificity({ page: group }) : rowSpecificity({ template: group });
          if (chosen.some((c) => c.kind === kind && c.group === group)) return;
          if (key === OFF && !members.some((p) => effective.get(p.path))) return; // nothing to cancel
          let gain = 0;
          members.forEach((p) => {
            const cur = effective.get(p.path) || null;
            if (cur && cur.spec >= spec) return; // a more specific general row already wins
            const next = { spec, key };
            gain += (ok(p, next) ? 1 : 0) - (ok(p, cur) ? 1 : 0);
          });
          const mergeable = kind === 'template' && chosen.some((c) => c.kind === 'template' && c.key === key);
          const score = gain - (mergeable ? 0 : 1);
          if (score > 0 && (!best || score > best.score)) best = { kind, group, members, key, sample, spec, score };
        };
        if (key !== OFF) templates.forEach((members, t) => consider('template', t, members));
        prefixes.forEach((members, pre) => { if (members.length > 1) consider('glob', pre, members); });
      });
      if (!best) break;
      chosen.push(best);
      best.members.forEach((p) => {
        const cur = effective.get(p.path);
        if (!cur || cur.spec < best.spec) effective.set(p.path, { spec: best.spec, key: best.key });
      });
    }
    // general rows: template rows with the same content merge into one
    const merged = new Map();
    chosen.forEach((c) => {
      if (c.key === OFF) {
        general.push({ page: c.group, template: '', blockId, placement: 'off' });
        return;
      }
      const { blockId: _, ...rest } = c.sample;
      if (c.kind === 'glob') {
        general.push({ page: c.group, template: '', blockId, ...rest });
      } else {
        if (!merged.has(c.key)) {
          const row = { page: '', template: [], blockId, ...rest };
          merged.set(c.key, row);
          general.push(row);
        }
        merged.get(c.key).template.push(c.group);
      }
    });
    general.forEach((r) => { if (Array.isArray(r.template)) r.template = r.template.sort().join(', '); });
    // exceptions
    pages.forEach((p) => {
      if (ok(p, effective.get(p.path) || null)) return;
      const want = desired.get(p.path);
      if (want) exceptions.push({ page: p.path, template: '', ...want });
      else exceptions.push({ page: p.path, template: '', blockId, placement: 'off' });
    });
  });
  // exceptions grouped by page, in that page's slot order
  const order = new Map(pages.map((p) => [p.path, p.rows.map((r) => r.blockId)]));
  exceptions.sort((a, b) => {
    if (a.page !== b.page) return a.page < b.page ? -1 : 1;
    const o = order.get(a.page) || [];
    return o.indexOf(a.blockId) - o.indexOf(b.blockId);
  });
  return [...general, ...exceptions];
}

/** Rows a page gets from a sheet (runtime matcher, `{meta:}` resolved). */
export function effectiveRows(json, page) {
  return pageBindings(json, { path: page.path, template: page.template })
    .map((r) => resolveMetaValues(r, (name) => page.meta[String(name).toLowerCase()] || ''));
}

const strip = (row) => {
  const out = {};
  Object.keys(row).filter((k) => !['page', 'template'].includes(k) && row[k] !== '' && row[k] != null)
    .sort().forEach((k) => { out[k] = row[k]; });
  return out;
};

/**
 * Pages whose effective rows differ from the desired ones (blocks, config, or the order of
 * blocks sharing one placement + section).
 */
export function verifyBindings(json, pages) {
  const problems = [];
  pages.forEach((p) => {
    const got = effectiveRows(json, p).map(strip);
    const want = p.rows.map((r) => strip(resolveMetaValues(r, (n) => p.meta[String(n).toLowerCase()] || '')));
    const byId = (list) => JSON.stringify([...list].sort((a, b) => (a.blockId < b.blockId ? -1 : 1)));
    if (byId(got) !== byId(want)) {
      problems.push({ page: p.path, kind: 'rows', got, want });
      return;
    }
    // per placement: the new sections in order (sheet order of first rows), and the blocks
    // of each section in order
    const groupOrder = (list) => {
      const g = {};
      list.forEach((r) => {
        const at = r.placement || 'end';
        const k = r.section || '';
        g[at] = g[at] || {};
        (g[at][k] = g[at][k] || []).push(r.blockId);
      });
      return JSON.stringify(Object.keys(g).sort().map((at) => [at, Object.entries(g[at])]));
    };
    if (groupOrder(got) !== groupOrder(want)) problems.push({ page: p.path, kind: 'order', got, want });
  });
  return problems;
}

/* ------------------------------------------------------------------ *
 * Wires                                                               *
 * ------------------------------------------------------------------ */

const CONSENT_ALWAYS = ['embed-video', 'embed-form', 'video-native'];
const CONSENT_IF_EMBED = ['columns-media', 'columns-tiles', 'venue-details'];

/** Ids of a page's authored blocks that take the consent wire (document order ids). */
export function consentTargets(page) {
  const counts = {};
  const ids = [];
  page.sections.forEach((s) => s.blocks.forEach((b) => {
    counts[b.name] = (counts[b.name] || 0) + 1;
    const id = `${b.name}-${counts[b.name]}`;
    if (CONSENT_ALWAYS.includes(b.name)) ids.push(id);
    else if (CONSENT_IF_EMBED.includes(b.name)) {
      const hrefs = [...b.html.matchAll(/href="([^"]+)"/g)].map((m) => decode(m[1]));
      if (hrefs.some((h) => /youtube|youtu\.be|vimeo|facebook|fb\.watch/i.test(h) && embedCategory(h) === 'marketing')) ids.push(id);
    }
  }));
  return ids;
}

function idSort(a, b) {
  const [, na, ia] = a.match(/^(.*)-(\d+)$/);
  const [, nb, ib] = b.match(/^(.*)-(\d+)$/);
  return na === nb ? Number(ia) - Number(ib) : (na < nb ? -1 : 1);
}

/** Global wire rows for the site (`page: *`). */
export function buildWires(pages) {
  const max = (name) => Math.max(0, ...pages.map((p) => p.sections
    .reduce((n, s) => n + s.blocks.filter((b) => b.name === name).length, 0)));
  const consent = [...new Set(pages.flatMap(consentTargets))].sort(idSort);
  const w = (sourceBlock, sourcePort, targetBlock, targetPort, urlSync = '') => ({
    page: '*', template: '', sourceBlock, sourcePort, targetBlock, targetPort, transform: '', urlSync,
  });
  const rows = [];
  if (max('location-personalize')) {
    rows.push(w('header-1', 'location', 'location-personalize-1', 'location'));
    rows.push(w('location-personalize-1', 'location', 'header-1', 'location'));
  }
  for (let i = 1; i <= max('location-cards'); i += 1) rows.push(w('header-1', 'location', `location-cards-${i}`, 'location'));
  for (let i = 1; i <= max('urgent-care-queue'); i += 1) rows.push(w('header-1', 'location', `urgent-care-queue-${i}`, 'location'));
  const has = (name) => pages.some((p) => p.rows.some((r) => r.blockId.startsWith(`${name}-`)));
  if (has('newsletter-signup')) rows.push(w('header-1', 'location', 'newsletter-signup-1', 'prefill'));
  consent.forEach((id) => rows.push(w('consent-1', 'consentState', id, 'consentState')));
  if (has('event-filter')) {
    rows.push(w('event-filter-1', 'filterState', 'event-list-1', 'filterState', 'q,category,venue,city,day,time,from,to,past,page'));
    rows.push(w('event-list-1', 'pageChange', 'event-filter-1', 'pageChange'));
  }
  if (has('news-filter')) {
    rows.push(w('news-filter-1', 'filterState', 'article-list-1', 'filterState', 'q,category,tag,author,page'));
    rows.push(w('article-list-1', 'pageChange', 'news-filter-1', 'pageChange'));
  }
  if (has('search-results')) {
    rows.push(w('search-box-1', 'filterState', 'search-results-1', 'filterState', 'q,page'));
    rows.push(w('search-results-1', 'pageChange', 'search-box-1', 'pageChange'));
  }
  return rows;
}

/* ------------------------------------------------------------------ *
 * Sheet                                                               *
 * ------------------------------------------------------------------ */

/** One Helix sheet `{ total, offset, limit, columns, data }`; every cell a string. */
export function sheet(rows, baseColumns) {
  const columns = [...baseColumns];
  rows.forEach((r) => Object.keys(r).forEach((k) => { if (!columns.includes(k)) columns.push(k); }));
  const data = rows.map((r) => Object.fromEntries(columns.map((c) => [c, r[c] == null ? '' : String(r[c])])));
  return {
    total: data.length, offset: 0, limit: data.length, columns, data,
  };
}

/** The multi-sheet document (`:version` 3, `:names` [wires, bindings]). */
export function wiringDocument(wires, bindings) {
  return {
    ':version': 3,
    ':names': ['wires', 'bindings'],
    ':type': 'multi-sheet',
    wires: sheet(wires, WIRE_COLUMNS),
    bindings: sheet(bindings, BINDING_COLUMNS),
  };
}

/**
 * Everything from in-memory inputs (testable).
 * @param {{path: string, report: object, html: string}[]} inputs one per page
 */
export function generate(inputs) {
  const pages = inputs.map(({ path: p, report, html }) => {
    const parsed = parsePage(html);
    return {
      path: p,
      template: parsed.meta.template || '',
      meta: parsed.meta,
      sections: parsed.sections,
      rows: desiredRows(report, parsed),
    };
  });
  let bindings = compressBindings(pages);
  const wires = buildWires(pages);
  let doc = wiringDocument(wires, bindings);
  let problems = verifyBindings(doc, pages);
  // general rows in the wrong relative order on a page: that page gets its own rows, in its
  // slot order (page rows win and keep their sheet order)
  const reorder = problems.filter((pr) => pr.kind === 'order').map((pr) => pr.page);
  if (reorder.length) {
    bindings = bindings.filter((r) => !reorder.includes(r.page));
    pages.filter((p) => reorder.includes(p.path))
      .forEach((p) => p.rows.forEach((r) => bindings.push({ page: p.path, template: '', ...r })));
    doc = wiringDocument(wires, bindings);
    problems = verifyBindings(doc, pages);
  }
  return { doc, pages, problems };
}

/* ------------------------------------------------------------------ *
 * CLI                                                                 *
 * ------------------------------------------------------------------ */

function walk(dir, ext, out = []) {
  if (!fs.existsSync(dir)) return out;
  fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f, ext, out);
    else if (e.name.endsWith(ext)) out.push(f);
  });
  return out;
}

function main(argv) {
  const [repo = '.', ...rest] = argv;
  const opt = (name, dflt) => {
    const i = rest.indexOf(name);
    return i >= 0 ? rest[i + 1] : dflt;
  };
  const reportsDir = opt('--reports', path.join(repo, 'tools/importer/reports'));
  const contentDir = opt('--content', path.join(repo, 'content'));
  const out = opt('--out', path.join(contentDir, 'config/wiring.json'));
  const templatesFile = path.join(repo, 'tools/importer/page-templates.json');
  const known = new Set();
  if (fs.existsSync(templatesFile)) {
    JSON.parse(fs.readFileSync(templatesFile, 'utf8')).templates.forEach((t) => t.urls.forEach((u) => {
      const url = typeof u === 'string' ? u : u.url;
      // document names over 100 characters are cut like the importer does (links/rewrite.js)
      const p = normalizePagePath(limitPath(new URL(url).pathname.replace(/\/$/, '')) || '/');
      known.add(p);
      known.add(p.replace(/_/g, '-')); // the importer sanitizes '_' in document paths
    }));
  }
  if (rest.includes('--resolve')) {
    // blocks every page gets from the sheet (runtime matcher): { path: [blockId, ...] }
    const target = opt('--resolve');
    const doc = JSON.parse(fs.readFileSync(out, 'utf8'));
    const result = {};
    walk(contentDir, '.plain.html').forEach((f) => {
      const rel = path.relative(contentDir, f).replace(/\.plain\.html$/, '');
      const p = pagePath(rel);
      if (known.size && !known.has(p)) return;
      const { meta } = parsePage(fs.readFileSync(f, 'utf8'));
      result[p] = effectiveRows(doc, { path: p, template: meta.template || '', meta }).map((r) => r.blockId);
    });
    fs.writeFileSync(target, JSON.stringify(result));
    console.log(JSON.stringify({ resolved: Object.keys(result).length, out: target }));
    return 0;
  }
  const inputs = [];
  const stale = [];
  walk(reportsDir, '.report.json').forEach((f) => {
    const report = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (report.status !== 'success' || !report.path) return;
    const p = pagePath(report.path);
    if (known.size && !known.has(p)) return;
    const file = path.join(contentDir, `${report.path.replace(/^\/+/, '')}.plain.html`);
    if (!fs.existsSync(file)) return;
    const html = fs.readFileSync(file, 'utf8');
    if (report.wiringVersion !== 1) {
      // not re-imported (e.g. a page whose local edits the importer kept): fine when it holds
      // no legacy dynamic block table, it then simply gets no wiring rows
      stale.push({ path: p, legacy: /<div class="(article-list|event-list|site-search)[ "]/.test(html) });
      inputs.push({ path: p, report: { ...report, wiring: [] }, html });
      return;
    }
    inputs.push({ path: p, report, html });
  });
  const leaks = inputs.filter((i) => i.html.includes('wiring-slot')).map((i) => i.path);
  const { doc, problems } = generate(inputs);
  const json = `${JSON.stringify(doc, null, 2)}\n`;
  if (!rest.includes('--dry-run')) {
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, json);
  }
  const summary = {
    out,
    pages: inputs.length,
    staleReports: stale.map((x) => x.path),
    staleWithLegacyBlocks: stale.filter((x) => x.legacy).map((x) => x.path),
    slotLeaks: leaks,
    wires: doc.wires.total,
    bindings: doc.bindings.total,
    bytes: Buffer.byteLength(json),
    minifiedBytes: Buffer.byteLength(JSON.stringify(doc)),
    problems: problems.length,
  };
  console.log(JSON.stringify(summary));
  const legacy = stale.filter((x) => x.legacy);
  if (legacy.length) console.error(`not re-imported and still holding legacy dynamic blocks (re-import): ${legacy.slice(0, 20).map((x) => x.path).join(' ')}${legacy.length > 20 ? ' …' : ''}`);
  problems.slice(0, 10).forEach((pr) => console.error(JSON.stringify(pr)));
  return problems.length || leaks.length || legacy.length ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  process.exitCode = main(process.argv.slice(2));
}

export { isCancelRow };
