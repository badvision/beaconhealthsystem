import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createRewriter, rewriteHtml, pagePath, mapKey, sanitizeSegment, limitSegment, limitPath,
} from '../tools/importer/links/rewrite.js';

const pages = [
  '/', '/about-us', '/news', '/events', '/library', '/contact-us', '/patients-and-visitors',
  '/news/2014/01/24/losasso-and-gruber', '/some-path', '/medical-oncology', '/library/terms-of-use',
];
const redirects = {
  '/ambulatory-infusion': { finalUrl: 'https://www.beaconhealthsystem.org/medical-oncology/', status: 200 },
  '/about-us/contact-us': { finalUrl: 'https://www.beaconhealthsystem.org/contact-us/', status: 200 },
  '/location/epworth-hospital': { finalUrl: 'https://locations.beaconhealthsystem.org/in/south-bend/memorial-epworth-center', status: 200 },
  '/know-my-risk': { finalUrl: 'https://www.beaconhealthsystem.org/know-my-risk/', status: 404 },
  '/beacon-occupational-health': { finalUrl: 'https://www.beaconhealthsystem.org/beacon-occupational-health/', status: 200 },
  '/old-tracked': { finalUrl: 'https://www.beaconhealthsystem.org/about-us/?_ga=2.1.2&utm_source=x', status: 200 },
  '/old-archive': { finalUrl: 'https://www.beaconhealthsystem.org/news/tag/kollins-crew/', status: 200 },
};
const labels = {
  'tag:kollins-crew': "Kollin's Crew",
  'event-category:child-birth-classes': 'ChildBirth Classes',
  'author:ealong': 'Elizabeth Long',
};
const { rewrite } = createRewriter({ pages, redirects, labels });
const r = (href, base) => rewrite(href, base).href;
const kind = (href) => rewrite(href).kind;
const SRC = 'https://www.beaconhealthsystem.org';

test('migrated pages become site-relative without trailing slash', () => {
  assert.equal(r(`${SRC}/about-us/`), '/about-us');
  assert.equal(r('http://www.beaconhealthsystem.org/about-us/'), '/about-us');
  assert.equal(r('https://beaconhealthsystem.org/about-us'), '/about-us');
  assert.equal(r('//www.beaconhealthsystem.org/about-us/'), '/about-us');
  assert.equal(r('/news/'), '/news');
  assert.equal(r(`${SRC}/news/2014/01/24/losasso-and-gruber/`), '/news/2014/01/24/losasso-and-gruber');
  assert.equal(kind(`${SRC}/about-us/`), 'page');
});

test('home is / and /index never appears', () => {
  assert.equal(r(`${SRC}/`), '/');
  assert.equal(r(SRC), '/');
  assert.equal(r('/index'), '/');
  assert.equal(r('/index.html'), '/');
  assert.equal(r(`${SRC}/#main`), '/#main');
});

test('query and hash are kept', () => {
  assert.equal(r(`${SRC}/patients-and-visitors/#amenities`), '/patients-and-visitors#amenities');
  assert.equal(r(`${SRC}/about-us/?a=1&b=2#team`), '/about-us?a=1&b=2#team');
  assert.equal(r('/news/?tag=Kollin%27s%20Crew'), '/news?tag=Kollin%27s%20Crew');
});

test('paths are matched like the importer sanitizes them (case, underscores, .html)', () => {
  assert.equal(r(`${SRC}/Some_Path/`), '/some-path');
  assert.equal(r('/about-us.html'), '/about-us');
  assert.equal(pagePath('/A_B/c%20d/'), '/a-b/c-d');
  assert.equal(sanitizeSegment('Caf%C3%A9'), 'cafe');
  assert.equal(mapKey('/About-Us/'), '/about-us');
  assert.equal(mapKey(''), '/');
});

test('relative links resolve against the page URL', () => {
  assert.equal(r('contact-us/', `${SRC}/`), '/contact-us');
  assert.equal(r('../about-us/', `${SRC}/news/x/`), `${SRC}/news/about-us/`); // not migrated → source
});

test('old URLs resolve through the redirect map', () => {
  assert.equal(r(`${SRC}/ambulatory-infusion/`), '/medical-oncology');
  assert.equal(r('/about-us/contact-us#form'), '/contact-us#form');
  assert.equal(r(`${SRC}/old-tracked/`), '/about-us', 'analytics params of the final URL are dropped');
  assert.equal(r(`${SRC}/old-archive/`), '/news?tag=kollin-s-crew', 'final URL goes through the view rules');
});

test('location redirects go to the Yext page when known, else stay', () => {
  assert.equal(r(`${SRC}/location/epworth-hospital/`), 'https://locations.beaconhealthsystem.org/in/south-bend/memorial-epworth-center');
  assert.equal(kind(`${SRC}/location/epworth-hospital/`), 'redirect-external');
  assert.equal(r('/location/unknown-place/'), `${SRC}/location/unknown-place/`);
  assert.equal(kind('/location/unknown-place/'), 'location');
});

test('dead and unresolved URLs stay absolute on the source', () => {
  assert.equal(r('/know-my-risk/'), `${SRC}/know-my-risk/`);
  assert.equal(kind('/know-my-risk/'), 'dead');
  assert.equal(r('http://beaconhealthsystem.org/beacon-occupational-health/'), `${SRC}/beacon-occupational-health/`);
  assert.equal(kind(`${SRC}/beacon-occupational-health/`), 'unresolved');
  assert.equal(r('/never-heard-of/?x=1'), `${SRC}/never-heard-of/?x=1`);
});

test('news taxonomy archives become filtered /news views', () => {
  assert.equal(r(`${SRC}/news/tag/kollins-crew/`), '/news?tag=kollin-s-crew');
  assert.equal(r(`${SRC}/news/tag/unknown-tag/page/2/`), '/news?tag=unknown-tag');
  assert.equal(r(`${SRC}/news/category/patient-stories/`), '/news?category=patient-stories');
  assert.equal(r(`${SRC}/news/category/parent/child/`), '/news?category=child');
  assert.equal(r(`${SRC}/news/author/ealong/`), '/news?author=elizabeth-long');
  assert.equal(r(`${SRC}/news/location_type/emergency-room/`), 'https://search.beaconhealthsystem.org/Locations.html?query=emergency+room');
  const dining = createRewriter({ pages, labels: { 'location_type:dining': 'Dining' } }).rewrite('/news/location_type/dining/');
  assert.equal(dining.href, 'https://search.beaconhealthsystem.org/Locations.html?query=Dining');
  assert.equal(kind(`${SRC}/news/tag/x/`), 'news-view');
});

test('events archive views become /events views; iCal exports stay', () => {
  assert.equal(r(`${SRC}/events/category/child-birth-classes/`), '/events?category=childbirth-classes');
  assert.equal(r(`${SRC}/events/category/child-birth-classes/breastfeeding/`), '/events?category=breastfeeding');
  assert.equal(r(`${SRC}/events/category/flu-clinic/list/?tribe-bar-date=2026-01-01`), '/events?category=flu-clinic&tribe-bar-date=2026-01-01');
  assert.equal(r(`${SRC}/events/list/?tribe-bar-search=yoga`), '/events?tribe-bar-search=yoga');
  assert.equal(r(`${SRC}/events/month/`), '/events');
  assert.equal(r(`${SRC}/events/2026-10/`), '/events');
  assert.equal(r(`${SRC}/events/list/?ical=1`), `${SRC}/events/list/?ical=1`);
  assert.equal(kind(`${SRC}/events/month/`), 'events-view');
});

test('documents, health library and other hosts', () => {
  assert.equal(r('http://www.beaconhealthsystem.org/wp-content/uploads/2020/a.pdf'), `${SRC}/wp-content/uploads/2020/a.pdf`);
  assert.equal(r('/wp-content/uploads/file/a%20b.PDF'), `${SRC}/wp-content/uploads/file/a%20b.PDF`);
  assert.equal(kind('/wp-content/uploads/x.csv'), 'document');
  assert.equal(r('/library/diseases-and-conditions/concussion/'), `${SRC}/library/diseases-and-conditions/concussion/`);
  assert.equal(kind('/es/libreria/recetas/x/'), 'library');
  assert.equal(r(`${SRC}/library/`), '/library', 'migrated library pages are pages');
  assert.equal(r(`${SRC}/library/terms-of-use/`), '/library/terms-of-use');
  ['https://providers.beaconhealthsystem.org/x/', 'https://locations.beaconhealthsystem.org/in/', 'https://search.beaconhealthsystem.org/',
    // eslint-disable-next-line no-script-url
    'mailto:a@b.org', 'tel:5745551212', '#top', 'javascript:void(0)', 'https://www.google.com/maps', 'webcal://www.beaconhealthsystem.org/?ical=1']
    .forEach((href) => assert.deepEqual(rewrite(href), { href, kind: 'other', changed: false }, href));
});

test('rewriting is idempotent', () => {
  [`${SRC}/about-us/`, '/news/tag/kollins-crew/', `${SRC}/events/category/child-birth-classes/`, '/know-my-risk/',
    `${SRC}/ambulatory-infusion/`, '/wp-content/uploads/a.pdf', '/location/epworth-hospital/', `${SRC}/`]
    .forEach((href) => {
      const once = r(href);
      assert.equal(r(once), once, href);
    });
});

test('rewriteHtml rewrites hrefs and keeps entities', () => {
  const html = '<p><a href="https://www.beaconhealthsystem.org/about-us/?a=1&amp;b=2">A</a> <a href="https://www.google.com/">G</a> <a class="x" href="/news/">N</a></p>';
  const { html: out, stats } = rewriteHtml(html, { rewrite });
  assert.equal(out, '<p><a href="/about-us?a=1&amp;b=2">A</a> <a href="https://www.google.com/">G</a> <a class="x" href="/news">N</a></p>');
  assert.equal(stats.changed, 2);
});

test('attachment pages resolve to the file; network errors are not dead; /es/library is library', () => {
  const rw = createRewriter({
    pages,
    redirects: {
      '/comm_why_1': { finalUrl: 'https://www.beaconhealthsystem.org/wp-content/uploads/2022/09/a.jpg', status: 200 },
      '/flaky': { finalUrl: 'chrome-error://chromewebdata/', status: 0 },
    },
  });
  assert.deepEqual(rw.rewrite('/comm_why_1/'), { href: `${SRC}/wp-content/uploads/2022/09/a.jpg`, kind: 'document', changed: true });
  assert.equal(rw.rewrite('/flaky/').kind, 'unresolved');
  assert.equal(rw.rewrite('/es/library/articles/x?content_id=1').kind, 'library');
});

test('document names over 100 characters are cut at a whole word', () => {
  const long = 'two-beacon-health-system-hospitals-awarded-advanced-total-hip-and-total-knee-replacement-certification-from-the-joint-commission';
  const short = 'two-beacon-health-system-hospitals-awarded-advanced-total-hip-and-total-knee-replacement';
  assert.equal(limitSegment(long), short);
  assert.ok(limitSegment('a'.repeat(130)).length === 100);
  assert.equal(limitSegment('short-name'), 'short-name');
  assert.equal(limitPath(`/news/2021/07/07/${long}`), `/news/2021/07/07/${short}`);
  assert.equal(pagePath(`/news/2021/07/07/${long}/`), `/news/2021/07/07/${short}`);
  // links to the old long URL resolve to the shortened page
  const res = createRewriter({ pages: [`/news/2021/07/07/${short}`] })
    .rewrite(`https://www.beaconhealthsystem.org/news/2021/07/07/${long}/`);
  assert.equal(res.href, `/news/2021/07/07/${short}`);
});
