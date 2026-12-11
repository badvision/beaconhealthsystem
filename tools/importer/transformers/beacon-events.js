/* eslint-disable */
/* global WebImporter */

/**
 * Beacon Health System single-event transformer (The Events Calendar: body.single-tribe_events,
 * #tribe-events-content.tribe-events-single). Does nothing on other pages.
 *
 * beforeTransform: reads the event facts from the page's schema.org Event JSON-LD (start/end,
 * venue, city, offers) and the meta list (categories) into params.beaconEvent; removes the hidden
 * duplicate prev/next bar (#tribe-events-header, display:none on the live site).
 *
 * afterMetadata: rebuilds the metadata block with the event-list query-index fields:
 * Title, Description, Image, Start Date, End Date, All Day, Venue, Organizer, City, Category, Template.
 */

function clean(t) {
  return (t || '').replace(/[\s ]+/g, ' ').trim();
}

function decodeEntities(document, text) {
  const div = document.createElement('div');
  div.innerHTML = text || '';
  return clean(div.textContent);
}

function isEventPage(document) {
  return !!document.querySelector('#tribe-events-content.tribe-events-single, .tribe-events-single-event-title');
}

function eventNode(document) {
  const scripts = [...document.querySelectorAll('script[type="application/ld+json"]')];
  for (let i = 0; i < scripts.length; i += 1) {
    try {
      const data = JSON.parse(scripts[i].textContent);
      const list = [].concat(data['@graph'] || data);
      const node = list.find((n) => n && [].concat(n['@type'] || []).includes('Event'));
      if (node) return node;
    } catch (e) {
      // ignore malformed JSON-LD
    }
  }
  return null;
}

function metaContent(document, name) {
  const el = document.querySelector(`meta[name="${name}"], meta[property="${name}"]`);
  return el ? clean(el.getAttribute('content')) : '';
}

function collect(document) {
  if (!isEventPage(document)) return null;
  const node = eventNode(document) || {};
  const location = [].concat(node.location || [])[0] || {};
  const address = location.address || {};
  const title = clean((document.querySelector('.tribe-events-single-event-title') || {}).textContent)
    || decodeEntities(document, node.name);
  const categories = [...document.querySelectorAll('.tribe-events-event-categories a, .tribe-events-event-meta a[rel="tag"]')]
    .map((a) => clean(a.textContent)).filter(Boolean);
  const startDate = node.startDate || '';
  const endDate = node.endDate || startDate;
  // all-day events carry a date without a time in the JSON-LD
  const allDay = /^\d{4}-\d{2}-\d{2}$/.test(startDate) || /T00:00:00/.test(startDate) && /T23:59:59/.test(endDate);
  // the event's own description text (the JSON-LD copy is a double-escaped excerpt)
  const descEl = document.querySelector('.tribe-events-single-event-description');
  let description = descEl ? clean(descEl.textContent) : '';
  if (!description) {
    description = decodeEntities(document, decodeEntities(document, node.description))
      .replace(/\\(['"])/g, '$1').replace(/\\n/g, ' ').trim();
  }
  if (!description) description = metaContent(document, 'og:description') || metaContent(document, 'description');
  if (description.length > 160) {
    const cut = description.slice(0, 157);
    description = `${cut.slice(0, cut.lastIndexOf(' ') > 100 ? cut.lastIndexOf(' ') : 157)}...`;
  }
  const featured = document.querySelector('.tribe-events-event-image img');
  const image = (featured && (featured.getAttribute('src') || featured.getAttribute('data-src'))) || '';
  return {
    title,
    description,
    image,
    startDate,
    endDate,
    allDay,
    venue: decodeEntities(document, location.name),
    // organizer name(s) for the organizer views' event-list pre-filter (index column 'organizer')
    organizers: (Array.isArray(node.organizer) ? node.organizer : [node.organizer])
      .map((o) => decodeEntities(document, (o && o.name) || '')).map(clean).filter(Boolean),
    city: clean(address.addressLocality),
    categories: [...new Set(categories)],
    // event series title (the 'Event Series:' marker / Series meta link) for the /series/ views'
    // event-list pre-filter (index column 'series')
    series: clean((document.querySelector('.tec_series_marker__title, .tribe-events-series-relationship-single-marker__title, .tec-events-pro-series-meta-detail--link a') || {}).textContent),
  };
}

function findMetadataTable(main) {
  return [...main.querySelectorAll('table')].reverse().find((t) => {
    const first = t.querySelector('tr');
    return first && clean(first.textContent).toLowerCase() === 'metadata';
  });
}

function afterMetadata(main, document, ev, templateName) {
  const base = WebImporter.Blocks.getMetadata(document) || {};
  const out = {};
  out.Title = ev.title || base.Title;
  const description = ev.description || base.Description;
  if (description) out.Description = description;
  if (ev.image) {
    const img = document.createElement('img');
    img.src = ev.image;
    img.alt = '';
    out.Image = img;
  } else if (base.Image) {
    out.Image = base.Image;
  }
  if (ev.startDate) out['Start Date'] = ev.startDate;
  if (ev.endDate) out['End Date'] = ev.endDate;
  if (ev.allDay) out['All Day'] = 'true';
  if (ev.venue) out.Venue = ev.venue;
  if (ev.organizers && ev.organizers.length) out.Organizer = ev.organizers.join(', ');
  if (ev.city) out.City = ev.city;
  if (ev.series) out.Series = ev.series;
  if (ev.categories.length) out.Category = ev.categories.join(', ');
  if (templateName) out.Template = templateName;

  const block = WebImporter.Blocks.getMetadataBlock(document, out);
  const existing = findMetadataTable(main);
  if (existing) existing.replaceWith(block);
  else main.append(block);
}

export default function transform(hookName, element, payload) {
  const document = (payload && payload.document) || (element && element.ownerDocument);
  if (!document) return;
  const params = (payload && payload.params) || {};

  if (hookName === 'beforeTransform') {
    if (!params.beaconEvent) {
      const ev = collect(document);
      if (ev) {
        params.beaconEvent = ev;
        // hidden duplicate of the footer prev/next bar
        // and the AJAX 'Loading Events' spinner (display:none)
        document.querySelectorAll('#tribe-events-header, .tribe-events-ajax-loading').forEach((n) => n.remove());
      }
    }
    return;
  }
  // events archive (/events/ list view): the <title> carries the live date range
  // ('Events from December 16 – March 8, 2027 – ...'), which goes stale; use a stable title
  if (hookName === 'afterMetadata' && !params.beaconEvent && element
    && /^\/events\/?$/.test(new URL(params.originalURL || 'https://x/', 'https://x/').pathname)) {
    const table = findMetadataTable(element);
    const cell = table && [...table.querySelectorAll('tr')]
      .find((tr) => clean(tr.firstElementChild && tr.firstElementChild.textContent) === 'Title');
    const value = cell && cell.children[1];
    if (value && /^Events from /i.test(clean(value.textContent))) value.textContent = 'Events – Beacon Health System';
    return;
  }
  const ev = params.beaconEvent;
  if (!ev) return;
  if (hookName === 'afterMetadata') {
    const templateName = (payload.template && payload.template.name) || '';
    afterMetadata(element, document, ev, templateName);
  }
}
