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

/** Taxonomy labels for the rewriter from migration-work/links/taxonomy.json. */
export function labelsFrom(taxonomy) {
  const labels = {};
  const kinds = {
    tag: 'tag', category: 'category', author: 'author', 'event-category': 'event-category', location_type: 'category',
  };
  Object.entries(kinds).forEach(([src, dst]) => {
    Object.entries((taxonomy && taxonomy[src]) || {}).forEach(([s, name]) => {
      if (!labels[`${dst}:${s}`]) labels[`${dst}:${s}`] = name;
    });
  });
  return labels;
}
