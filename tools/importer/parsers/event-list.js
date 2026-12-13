/* eslint-disable */
/* global WebImporter */

/**
 * event-list parser (The Events Calendar list view / shortcode).
 * The event-list block is data driven (blocks/event-list README), so the parser emits config
 * rows, not the rendered events:
 *   Category (tribe_events_cat from the view links), Limit (events rendered, when any),
 *   Subscribe (calendar links), No Results (notice text).
 * The catalog matches several pieces of one tribe view (messages, top bar, subscribe dropdown);
 * the first piece replaces the whole view container with one block, later pieces are skipped.
 * Matched elements that are not part of a tribe events view are left as default content.
 */

import { wiringSlot, addWiringMeta } from '../wiring/slot.js';

const VIEW_SEL = '[data-js="tribe-events-view"], .tribe-events-view, .tribe-events';
// the event-list block's own empty-state text: not repeated in the binding row
const DEFAULT_EMPTY = 'There were no results found.';
const SHARED_FEED_LABELS = /^(google calendar|icalendar|outlook 365|outlook live)$/i;

/**
 * Subscribe links as one binding value (`Label|url; Label|url`, event-filter `subscribe`).
 * On a venue / organizer / series view only the four site-feed links are kept, without the
 * per-view Outlook `name` param, so every such page shares one template row; the per-view
 * WordPress "Export .ics" endpoints are left out (they do not exist on EDS).
 */
function subscribeValue(links, sharedOnly) {
  return links
    .map((a) => ({ label: clean(a.textContent), url: a.getAttribute('href') || '' }))
    .filter((l) => l.url && (!sharedOnly || SHARED_FEED_LABELS.test(l.label)))
    .map((l) => {
      let url = l.url.replace(/[;|]/g, encodeURIComponent);
      // the name is the last param and may hold a raw '&' ("Health & Fitness")
      if (sharedOnly) url = url.replace(/&name=.*$/, '');
      return `${(l.label || url).replace(/[;|]/g, ' ')}|${url}`;
    })
    .join('; ');
}

function clean(t) {
  return (t || '').replace(/\s+/g, ' ').trim();
}

function link(document, href, text) {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = clean(text) || href;
  return a;
}

/**
 * Single event page 'Related Events' (ul.tribe-related-events): a related-cards event-list
 * pre-filtered on the event's first category, as many cards as the source shows.
 */
function relatedEvents(document, list, params) {
  const single = list.closest('#tribe-events-content') || document;
  const cat = single.querySelector('.tribe-events-event-categories a, .tribe-events-event-meta a[rel="tag"]');
  // Wire Blocks Phase C: created from the wiring sheet. One event-detail template row serves
  // every event page: the category comes from the page metadata `Related Category` (the
  // event's first category, as on the source), and the list shows up to 3 cards (the
  // source's maximum; it shows fewer when fewer events match)
  const category = cat ? clean(cat.textContent) : '';
  addWiringMeta(params, 'Related Category', category);
  return wiringSlot(document, [{
    name: 'event-list',
    classes: 'related-cards',
    config: { category: category ? '{meta:related-category}' : '', limit: '3' },
  }]);
}

export default function parse(element, { document, params }) {
  if (!element.isConnected && !element.parentElement) return;

  const related = element.matches('ul.tribe-related-events') ? element : null;
  if (related) {
    related.replaceWith(relatedEvents(document, related, params));
    return;
  }
  // a single event's own 'Add to calendar' dropdown belongs to event-details, not to a listing
  if (element.closest('#tribe-events-content.tribe-events-single')
    && !element.querySelector('.tribe-events-calendar-list__event, .tribe-events-pro-photo__event')) return;

  let view = element.closest(VIEW_SEL);
  // outermost tribe view wrapper
  while (view && view.parentElement && view.parentElement.closest(VIEW_SEL)) {
    view = view.parentElement.closest(VIEW_SEL);
  }
  if (!view) view = element.querySelector(VIEW_SEL);
  if (!view) {
    // not an events listing (catalog mis-match, e.g. an intro row with a Nivo gallery):
    // keep it as default content, minus slider chrome and duplicated slice images
    element.querySelectorAll('.nivo-box, .nivo-slice, .nivo-directionNav, .nivo-controlNav, .nivo-caption, img.nivo-main-image')
      .forEach((n) => n.remove());
    return;
  }

  const cells = [];

  // category pre-filter from any view/subscribe link
  const hrefs = [...view.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'));
  let category = '';
  hrefs.some((h) => {
    let decoded = h;
    try { decoded = decodeURIComponent(decodeURIComponent(h)); } catch (e) { /* keep */ }
    const m = decoded.match(/tribe_events_cat=([^&#\s]+)/);
    if (m) category = m[1];
    return !!m;
  });
  if (category) cells.push(['Category', category]);

  // venue page view (/venue/<slug>/): pre-filter on the venue, so the block lists only its events
  // (venue name from the meta title or the page <title> 'Name > Beacon Health System'; an unnamed
  // venue falls back to its URL slug, which matches no event, like the source's empty list)
  if (view.matches('.tribe-events-view--venue')) {
    const metaTitle = view.querySelector('.tribe-events-pro-venue__meta-title');
    const pageTitle = clean((document.querySelector('title') || {}).textContent).split(/\s+[>|–-]\s+Beacon Health System/)[0];
    let venue = clean(metaTitle && metaTitle.textContent) || (/^[>|–-]/.test(pageTitle) ? '' : pageTitle);
    if (!venue) {
      const canon = document.querySelector('link[rel="canonical"]');
      const m = ((canon && canon.getAttribute('href')) || '').match(/\/venue\/([^/?#]+)/);
      venue = m ? m[1] : '';
    }
    if (venue) {
      cells.push(['Venue', venue]);
      addWiringMeta(params, 'Venue', venue);
    }
  }

  // organizer page view (/organizer/<slug>/): pre-filter on the organizer name (header title,
  // optional; any catalog piece of the view resolves to the same .tribe-events-view)
  if (view.matches('.tribe-events-view--organizer')) {
    const orgTitle = view.querySelector('.tribe-events-header__title-text, .tribe-events-header__title h1');
    const organizer = clean(orgTitle && orgTitle.textContent);
    if (organizer) {
      cells.push(['Organizer', organizer]);
      addWiringMeta(params, 'Organizer', organizer);
    }
  }

  // event series view (/series/<slug>/, The Events Calendar Pro summary list inside the series
  // post): pre-filter on the series title (the post's h1.entry_title), index column 'series'.
  // Any catalog piece of the view (whole view div, events bar, top bar, subscribe dropdown,
  // paging nav: 1 or 4 direct children) resolves to the same outer view above.
  if (view.matches('.tribe-events-view--summary') && view.closest('.tribe_event_series, [class*="tribe_event_series"]')) {
    const post = view.closest('article') || document;
    const seriesTitle = post.querySelector('h1.entry_title, h1.entry-title, h1');
    const series = clean(seriesTitle && seriesTitle.textContent);
    if (series) {
      cells.push(['Series', series]);
      addWiringMeta(params, 'Series', series);
    }
  }

  // one count per event: list rows (li) when present, else the event articles / photo tiles
  // (a list row wraps its article, so counting both doubled the page size)
  const rows = view.querySelectorAll('.tribe-events-calendar-list__event-row');
  const events = rows.length ? rows : view.querySelectorAll('.tribe-events-calendar-list__event, .tribe-events-pro-photo__event');
  if (events.length) cells.push(['Limit', String(events.length)]);

  const subs = [...view.querySelectorAll('.tribe-events-c-subscribe-dropdown__list-item-link[href], .tribe-events-c-ical a[href]')];
  if (subs.length) {
    const p = document.createElement('p');
    subs.forEach((a, i) => {
      if (i > 0) p.append(document.createElement('br'));
      p.append(link(document, a.getAttribute('href'), a.textContent));
    });
    cells.push(['Subscribe', p]);
  }

  const notice = view.querySelector('.tribe-events-c-messages__message div, .tribe-events-c-messages__message-list-item');
  if (notice && clean(notice.textContent)) cells.push(['No Results', clean(notice.textContent)]);

  if (!cells.length) cells.push(['Limit', '10']);

  // Wire Blocks Phase C: the toolbar (event-filter) and the list (event-list) are created from
  // the wiring sheet; the slot carries their config (pre-filters lock the list, subscribe links
  // go to the filter). Same placement + section: filters left, list right.
  const value = (key) => {
    const c = cells.find((r) => r[0] === key);
    return c && typeof c[1] === 'string' ? c[1] : '';
  };
  const perView = !!(value('Venue') || value('Organizer') || value('Series'));
  const empty = value('No Results');
  const block = wiringSlot(document, [
    { name: 'event-filter', config: { subscribe: subscribeValue(subs, perView) } },
    {
      name: 'event-list',
      config: {
        category: value('Category'),
        venue: value('Venue'),
        organizer: value('Organizer'),
        series: value('Series'),
        pageSize: '10',
        noResults: empty && empty !== DEFAULT_EMPTY ? empty : '',
      },
    },
  ]);
  // Content of the view's header that is not part of the listing stays above the block:
  // blocks already parsed inside it (venue/organizer meta of /venue/ and /organizer/ views),
  // the view title (the /events/ archive's visually hidden 'Events', or 'Events at this venue')
  // as h1 when the page has no other h1 (else h2), and the '« All Events' back link.
  // Every catalog piece of the view (top bar, messages, subscribe; 1-4 per page) resolves to the
  // same closest .tribe-events-view above, so one block replaces the whole view whichever piece
  // comes first. Source order kept: venue/organizer name (header title h1, optional), back link
  // (optional), meta tables (optional), 'Events at this venue' title (optional).
  const keep = [];
  const nameEl = view.querySelector('.tribe-events-header__title .tribe-events-header__title-text, .tribe-events-header__title h1');
  const name = clean(nameEl && nameEl.textContent);
  let hasH1 = [...document.querySelectorAll('h1')].some((h) => !view.contains(h));
  if (name) {
    const h = document.createElement(hasH1 ? 'h2' : 'h1');
    h.textContent = name;
    keep.push(h);
    hasH1 = true;
  }
  const back = view.querySelector('nav.tribe-events-back a[href]');
  if (back && clean(back.textContent)) {
    keep.push(makeP(document, link(document, back.getAttribute('href'), back.textContent)));
  }
  keep.push(...[...view.querySelectorAll('table')].filter((t) => !t.parentElement.closest('table')));
  const title = view.querySelector('.tribe-events-header__content-title h1, .tribe-events-header__content-title-text');
  // a screen-reader-only view title ('Events', h1.screen-reader-text) is kept only as the page's
  // h1 when there is none (/events/); under a visible page title (/series/ posts) it is dropped
  const srOnly = title && title.matches('.screen-reader-text, .tec-a11y-title-hidden, .tribe-common-a11y-visual-hide');
  if (title && clean(title.textContent) && !(srOnly && hasH1)) {
    const h = document.createElement(hasH1 ? 'h2' : 'h1');
    h.textContent = clean(title.textContent);
    keep.push(h);
  }
  view.replaceWith(...keep, block);
}

function makeP(document, child) {
  const p = document.createElement('p');
  p.append(child);
  return p;
}
