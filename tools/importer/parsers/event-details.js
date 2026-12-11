/* eslint-disable */
/* global WebImporter */

/**
 * event-details parser (The Events Calendar / tribe markup).
 * Rows (blocks/event-details README): optional free rows, then label | value rows:
 *   Date, Time, Cost, Event Categories, Website, Venue, Address, Phone, Venue Website,
 *   Organizer, Organizer Phone, Organizer Email, Map, Register, Previous, Next.
 * Handles:
 *  - single-event meta (div.tribe-events-event-meta / .tribe-events-meta-group dl > dt + dd)
 *  - schedule line (.tribe-events-schedule) when no meta "Date" exists
 *  - prev/next navigation (.tribe-events-nav-previous/next, tribe-events-c-nav list pagination);
 *    disabled buttons carry no link and are skipped, "Today" is dropped.
 */

function clean(t) {
  return (t || '').replace(/\s+/g, ' ').trim();
}

function linkEl(document, href, text) {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = clean(text) || href;
  return a;
}

function valueOf(document, dd) {
  const links = [...dd.querySelectorAll('a[href]')];
  if (links.length === 1 && clean(links[0].textContent) === clean(dd.textContent)) {
    return linkEl(document, links[0].getAttribute('href'), links[0].textContent);
  }
  if (links.length) {
    const p = document.createElement('p');
    [...dd.childNodes].forEach((n) => p.append(n.cloneNode(true)));
    p.querySelectorAll('svg, script, style').forEach((x) => x.remove());
    return p;
  }
  // keep address line breaks
  if (dd.querySelector('br, .tribe-street-address, .tribe-locality')) {
    const p = document.createElement('p');
    const parts = [...dd.querySelectorAll('.tribe-street-address, .tribe-locality, .tribe-region, .tribe-postal-code, .tribe-country-name')]
      .map((x) => clean(x.textContent)).filter(Boolean);
    p.textContent = parts.length ? parts.join(', ') : clean(dd.textContent);
    return p;
  }
  return clean(dd.textContent);
}

function groupLabel(group) {
  const cls = group.className || '';
  if (/venue/.test(cls)) return 'venue';
  if (/organizer/.test(cls)) return 'organizer';
  return 'details';
}

function normalizeLabel(raw, groupType, dd) {
  const label = clean(raw).replace(/:$/, '');
  if (!label) {
    if (dd && dd.matches('.tribe-venue')) return 'Venue';
    if (dd && dd.matches('.tribe-organizer')) return 'Organizer';
    if (dd && dd.matches('.tribe-venue-location, .location')) return 'Address';
    return '';
  }
  if (groupType === 'organizer' && /^(phone|email|website)$/i.test(label)) return `Organizer ${label}`;
  if (groupType === 'venue' && /^website$/i.test(label)) return 'Venue Website';
  return label;
}

function metaRows(document, element) {
  const rows = [];
  const groups = element.querySelectorAll('.tribe-events-meta-group');
  const scopes = groups.length ? [...groups] : [...element.querySelectorAll('dl')];
  scopes.forEach((g) => {
    const type = groupLabel(g);
    const dl = g.matches('dl') ? g : g.querySelector('dl');
    if (!dl) return;
    let pendingLabel = '';
    [...dl.children].forEach((child) => {
      if (child.tagName === 'DT') {
        pendingLabel = child.textContent;
        return;
      }
      if (child.tagName !== 'DD') return;
      let label = normalizeLabel(pendingLabel, type, child);
      if (!label && type === 'venue' && !rows.some((r) => r[0] === 'Venue')) label = 'Venue';
      if (!label && type === 'organizer' && !rows.some((r) => r[0] === 'Organizer')) label = 'Organizer';
      if (!label) label = child.matches('.tribe-venue-location, .location') ? 'Address' : '';
      const value = valueOf(document, child);
      if (label && (typeof value !== 'string' || value)) rows.push([label, value]);
      pendingLabel = '';
    });
    // map link inside the venue group
    const map = g.querySelector('a.tribe-events-gmap[href], a[href*="maps.google"], a[href*="google.com/maps"]');
    if (map && !rows.some((r) => r[0] === 'Map')) rows.push(['Map', linkEl(document, map.getAttribute('href'), map.textContent || 'Google Map')]);
  });
  return rows;
}

function navRows(document, element) {
  const rows = [];
  const prev = element.querySelector('.tribe-events-nav-previous a[href], a.tribe-events-c-nav__prev[href], a[rel="prev"][href]');
  const next = element.querySelector('.tribe-events-nav-next a[href], a.tribe-events-c-nav__next[href], a[rel="next"][href]');
  if (prev) rows.push(['Previous', linkEl(document, prev.getAttribute('href'), clean(prev.textContent).replace(/^«\s*/, ''))]);
  if (next) rows.push(['Next', linkEl(document, next.getAttribute('href'), clean(next.textContent).replace(/\s*»$/, ''))]);
  return rows;
}

export default function parse(element, { document }) {
  const cells = [];

  // free rows: title / featured image when the element is a whole single-event wrapper
  const title = element.querySelector('.tribe-events-single-event-title');
  if (title && clean(title.textContent)) {
    const h = document.createElement('h1');
    h.textContent = clean(title.textContent);
    cells.push([h, '']);
  }
  const featured = element.querySelector('.tribe-events-event-image img[src]');
  if (featured) {
    const img = document.createElement('img');
    img.src = featured.getAttribute('src');
    img.alt = featured.getAttribute('alt') || '';
    cells.push([img, '']);
  }

  const meta = metaRows(document, element);
  if (!meta.some((r) => r[0] === 'Date')) {
    const schedule = element.querySelector('.tribe-events-schedule h2, .tribe-events-schedule .tribe-event-date-start');
    if (schedule && clean(schedule.textContent)) cells.push(['Date', clean(schedule.textContent)]);
    const cost = element.querySelector('.tribe-events-schedule .tribe-events-cost');
    if (cost && clean(cost.textContent) && !meta.some((r) => r[0] === 'Cost')) cells.push(['Cost', clean(cost.textContent)]);
  }
  cells.push(...meta);

  // registration link (button in the description or tickets area)
  const reg = [...element.querySelectorAll('a[href]')].find((a) => /regist|sign up|rsvp|tickets/i.test(a.textContent)
    && !a.closest('.tribe-events-c-nav, .tribe-events-nav-pagination'));
  if (reg && !cells.some((r) => r[0] === 'Register')) cells.push(['Register', linkEl(document, reg.getAttribute('href'), reg.textContent)]);

  cells.push(...navRows(document, element));

  if (!cells.length) return;
  const block = WebImporter.Blocks.createBlock(document, { name: 'event-details', cells });
  element.replaceWith(block);
}
