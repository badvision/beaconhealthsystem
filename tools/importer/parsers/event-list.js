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

const VIEW_SEL = '[data-js="tribe-events-view"], .tribe-events-view, .tribe-events';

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
function relatedEvents(document, list) {
  const single = list.closest('#tribe-events-content') || document;
  const cat = single.querySelector('.tribe-events-event-categories a, .tribe-events-event-meta a[rel="tag"]');
  const cells = [];
  if (cat && clean(cat.textContent)) cells.push(['Category', clean(cat.textContent)]);
  const count = list.querySelectorAll(':scope > li').length;
  cells.push(['Limit', String(count || 3)]);
  return WebImporter.Blocks.createBlock(document, { name: 'event-list (related-cards)', cells });
}

export default function parse(element, { document }) {
  if (!element.isConnected && !element.parentElement) return;

  const related = element.matches('ul.tribe-related-events') ? element : null;
  if (related) {
    related.replaceWith(relatedEvents(document, related));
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

  const block = WebImporter.Blocks.createBlock(document, { name: 'event-list', cells });
  // the /events/ archive view carries the page's only h1 (visually hidden 'Events' title):
  // keep it as default content above the block when nothing else on the page is an h1
  const title = view.querySelector('.tribe-events-header__content-title h1');
  const otherH1 = [...document.querySelectorAll('h1')].some((h) => !view.contains(h));
  if (title && clean(title.textContent) && !otherH1) {
    const h1 = document.createElement('h1');
    h1.textContent = clean(title.textContent);
    view.replaceWith(h1, block);
    return;
  }
  view.replaceWith(block);
}
