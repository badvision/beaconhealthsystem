/**
 * Fallback index sheets from the imported pages' metadata (used by article-list / news-filter /
 * event-list / event-filter while the live query index is missing or empty).
 *
 *   node tools/importer/links/gen-index-sheets.mjs <repo>
 *
 * content/news/news-index.json     /news/** posts (template news-article with a date), newest first:
 *                                  path, title, image, description, date, author, category, tags, template
 * content/events/events-index.json /event/** pages, newest start first:
 *                                  path, title, startDate, endDate, allDay, venue, city, category,
 *                                  organizer, series, image, description
 * Single-sheet JSON ({total, offset, limit, data, ":type": "sheet"}, the DA sheet format of
 * content/forms/*.json). The same columns as migration-work/links/query.yaml.
 */
import fs from 'fs';
import path from 'path';
import { listPages, writeJson } from './common.mjs';

const repo = path.resolve(process.argv[2] || '.');
const contentDir = path.join(repo, 'content');

const decode = (s) => `${s || ''}`
  .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(Number(n)))
  .replace(/&amp;/g, '&');
const text = (html) => decode(`${html || ''}`.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

/** The page metadata block as { lower-case key: { text, img } }. */
export function readMetadata(html) {
  const at = html.lastIndexOf('<div class="metadata">');
  if (at < 0) return {};
  const block = html.slice(at + '<div class="metadata">'.length);
  const meta = {};
  [...block.matchAll(/<div><div>(.*?)<\/div><div>(.*?)<\/div><\/div>/g)].forEach(([, k, v]) => {
    const key = text(k).toLowerCase();
    if (!key || meta[key]) return;
    const img = (v.match(/<img[^>]*\ssrc="([^"]+)"/) || [])[1] || '';
    meta[key] = { text: text(v), img: decode(img) };
  });
  return meta;
}

const pages = listPages(contentDir);
const get = (m, k) => (m[k] ? m[k].text : '');
const sheet = (data) => ({
  total: data.length, offset: 0, limit: data.length, data, ':type': 'sheet',
});

const news = [];
const events = [];
pages.forEach(({ path: p, file }) => {
  const isNews = p.startsWith('/news/');
  const isEvent = p.startsWith('/event/');
  if (!isNews && !isEvent) return;
  const m = readMetadata(fs.readFileSync(file, 'utf8'));
  if (isNews) {
    if (get(m, 'template') !== 'news-article' || !get(m, 'date')) return;
    news.push({
      path: p,
      title: get(m, 'title'),
      image: (m.image && (m.image.img || m.image.text)) || '',
      description: get(m, 'description'),
      date: get(m, 'date'),
      author: get(m, 'author'),
      category: get(m, 'category'),
      tags: get(m, 'tags'),
      template: get(m, 'template'),
    });
  } else {
    if (!get(m, 'start date')) return;
    events.push({
      path: p,
      title: get(m, 'title'),
      startDate: get(m, 'start date'),
      endDate: get(m, 'end date'),
      allDay: get(m, 'all day'),
      venue: get(m, 'venue'),
      city: get(m, 'city'),
      category: get(m, 'category'),
      organizer: get(m, 'organizer'),
      series: get(m, 'series'),
      image: (m.image && (m.image.img || m.image.text)) || '',
      description: get(m, 'description'),
    });
  }
});

const time = (v) => {
  const t = Date.parse(v);
  return Number.isNaN(t) ? 0 : t;
};
news.sort((a, b) => time(b.date) - time(a.date) || a.path.localeCompare(b.path));
events.sort((a, b) => time(b.startDate) - time(a.startDate) || a.path.localeCompare(b.path));

writeJson(path.join(contentDir, 'news/news-index.json'), sheet(news), 2);
writeJson(path.join(contentDir, 'events/events-index.json'), sheet(events), 2);
console.log(JSON.stringify({
  news: news.length,
  newsColumns: Object.keys(news[0] || {}),
  newest: news[0] && news[0].date,
  events: events.length,
  eventColumns: Object.keys(events[0] || {}),
}));
