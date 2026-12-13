/**
 * Wiring sheet generator (tools/importer/wiring/gen-wiring.mjs) on the fixtures in
 * test/fixtures/wiring (imported content + page reports with `wiring` slots).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  splitSections,
  parsePage,
  placementFor,
  metaize,
  pagePath,
  generate,
  effectiveRows,
  consentTargets,
  wiringDocument,
} from '../tools/importer/wiring/gen-wiring.mjs'; // eslint-disable-line import/extensions

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures/wiring');

function walk(d, out = []) {
  fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
    const f = path.join(d, e.name);
    if (e.isDirectory()) walk(f, out);
    else out.push(f);
  });
  return out;
}

function fixtureInputs() {
  return walk(path.join(dir, 'reports')).sort().map((f) => {
    const report = JSON.parse(fs.readFileSync(f, 'utf8'));
    return {
      path: pagePath(report.path),
      report,
      html: fs.readFileSync(path.join(dir, 'content', `${report.path}.plain.html`), 'utf8'),
    };
  });
}

const sec = (styles, isMeta = false) => ({ styles, blocks: [], isMeta });

test('splitSections / parsePage: top-level sections, styles, blocks and metadata', () => {
  const html = '<div><p>a</p></div>\n<div><div class="cards x"><div><div>c</div></div></div>'
    + '<div class="section-metadata"><div><div>style</div><div>Light Gray, dark-links</div></div></div></div>\n'
    + '<div><div class="metadata"><div><div>Template</div><div>news-article</div></div>'
    + '<div><div>Venue</div><div>Century &amp; Co</div></div>'
    + '<div><div>Related Category</div><div>Breastfeeding</div></div></div></div>';
  assert.equal(splitSections(html).length, 3);
  const page = parsePage(html);
  assert.deepEqual(page.sections.map((s) => s.styles), [[], ['light-gray', 'dark-links'], []]);
  assert.deepEqual(page.sections[1].blocks.map((b) => [b.name, b.classes]), [['cards', ['x']]]);
  assert.deepEqual(page.sections.map((s) => s.isMeta), [false, false, true]);
  assert.equal(page.meta.template, 'news-article');
  assert.equal(page.meta.venue, 'Century & Co');
  // keys as Helix <meta> names ({meta:related-category})
  assert.equal(page.meta['related-category'], 'Breastfeeding');
});

test('placementFor: pale-blue anchor, end, style anchors, index, start', () => {
  const s = [sec([]), sec(['dark-links']), sec(['pale-blue']), sec([], true)];
  assert.equal(placementFor(s, 1), 'before:pale-blue');
  assert.equal(placementFor(s, 2), 'end');
  assert.equal(placementFor(s, -1), 'start');
  assert.equal(placementFor([sec([]), sec(['blue']), sec(['orange']), sec(['pale-blue'])], 0), 'before:blue');
  // next style not first of its kind → anchor after the current section's own style
  assert.equal(placementFor([sec([]), sec(['blue']), sec(['orange']), sec(['blue']), sec([])], 2), 'after:orange');
  // pale-blue that is not the first pale-blue section is no anchor
  assert.equal(placementFor([sec(['pale-blue']), sec([]), sec(['pale-blue']), sec([])], 1), '1');
  assert.equal(placementFor([sec([]), sec([]), sec([]), sec([], true)], 1), '1');
});

test('metaize: config equal to page metadata becomes {meta:key}', () => {
  assert.deepEqual(
    metaize({ venue: 'Century Center', pageSize: '10', category: 'Other' }, { venue: 'Century Center', category: 'Flu' }),
    { venue: '{meta:venue}', pageSize: '10', category: 'Other' },
  );
});

test('generate: template rows, glob/template meta rows, cancel and page rows; verified', () => {
  const { doc, pages, problems } = generate(fixtureInputs());
  assert.deepEqual(problems, []);
  const rows = doc.bindings.data;
  const strip = rows.filter((r) => r.blockId === 'article-list-1');
  // one template row serves the card-grid pages and the news posts
  const general = strip.find((r) => !r.page);
  assert.equal(general.template, 'card-grid-page, news-article');
  assert.equal(general.placement, 'before:pale-blue');
  assert.equal(general.section, 'light-gray');
  assert.equal(general.heading, 'Recent news and inspiring stories');
  // /library (card-grid-page without the strip): cancel row
  assert.ok(strip.some((r) => r.page === '/library' && r.placement === 'off'));
  // the post whose Related Information is not pale-blue: its own row with the index placement
  const own = strip.find((r) => r.page === '/news/2024/01/03/post-c');
  assert.equal(own.placement, '1');
  // venue pages: one row per block with {meta:venue}; /events: page rows
  const venueList = rows.filter((r) => r.blockId === 'event-list-1' && !r.page.startsWith('/events'));
  assert.equal(venueList.length, 1);
  assert.equal(venueList[0].venue, '{meta:venue}');
  assert.ok(rows.some((r) => r.page === '/events' && r.blockId === 'event-filter-1' && r.subscribe.includes('iCalendar')));
  // filter row before list row (they share one section)
  const ids = rows.map((r) => `${r.page}|${r.blockId}`);
  assert.ok(ids.indexOf('/events|event-filter-1') < ids.indexOf('/events|event-list-1'));
  assert.equal(rows.length, 7);
  // runtime view of a venue page
  const hall = pages.find((p) => p.path === '/venue/hall');
  const got = effectiveRows(doc, hall);
  assert.deepEqual(got.map((r) => [r.blockId, r.placement, r.section]), [
    ['event-filter-1', 'before:pale-blue', 'venue-view'],
    ['event-list-1', 'before:pale-blue', 'venue-view'],
  ]);
  assert.equal(got[1].venue, 'Century Center');
  assert.deepEqual(effectiveRows(doc, pages.find((p) => p.path === '/library')), []);
});

test('generate: global wires (location, consent ids, filter pairs)', () => {
  const { doc, pages } = generate(fixtureInputs());
  const wires = doc.wires.data.map((w) => `${w.sourceBlock}.${w.sourcePort}>${w.targetBlock}.${w.targetPort}`);
  assert.ok(wires.includes('header-1.location>location-cards-1.location'));
  assert.ok(wires.includes('header-1.location>location-cards-2.location'));
  assert.ok(!wires.some((w) => w.includes('location-personalize')));
  assert.ok(wires.includes('consent-1.consentState>embed-video-1.consentState'));
  assert.ok(wires.includes('consent-1.consentState>columns-media-2.consentState'));
  assert.ok(!wires.includes('consent-1.consentState>columns-media-1.consentState'));
  const ef = doc.wires.data.find((w) => w.sourceBlock === 'event-filter-1');
  assert.equal(ef.urlSync, 'q,category,venue,city,day,time,from,to,past,page');
  assert.ok(wires.includes('event-list-1.pageChange>event-filter-1.pageChange'));
  assert.ok(!wires.some((w) => w.startsWith('news-filter')));
  assert.ok(doc.wires.data.every((w) => w.page === '*'));
  assert.deepEqual(consentTargets(pages.find((p) => p.path === '/news/2024/01/03/post-c')), ['embed-video-1', 'columns-media-2']);
});

test('wiringDocument: Helix multi-sheet shape, string cells, columns', () => {
  const doc = wiringDocument(
    [{
      page: '*', sourceBlock: 'a-1', sourcePort: 'x', targetBlock: 'b-1', targetPort: 'y',
    }],
    [{ page: '/a', blockId: 'c-1', pageSize: 6 }],
  );
  assert.equal(doc[':version'], 3);
  assert.equal(doc[':type'], 'multi-sheet');
  assert.deepEqual(doc[':names'], ['wires', 'bindings']);
  ['wires', 'bindings'].forEach((name) => {
    const s = doc[name];
    assert.equal(s.total, s.data.length);
    assert.equal(s.offset, 0);
    assert.equal(s.limit, s.data.length);
    s.data.forEach((r) => {
      assert.deepEqual(Object.keys(r), s.columns);
      Object.values(r).forEach((v) => assert.equal(typeof v, 'string'));
    });
  });
  assert.deepEqual(doc.bindings.columns, ['page', 'template', 'blockId', 'placement', 'section', 'classes', 'pageSize']);
  assert.equal(doc.bindings.data[0].pageSize, '6');
  assert.equal(doc.wires.data[0].template, '');
});
