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

/**
 * Current tribe single-event meta: ul.tribe-events-meta-list > li with a label span and a value
 * span; the venue group has a name item (link to /venue/...), an address item (with the
 * '+ Google Map' link) and a 'View Venue Website' item; organizers are the same shape.
 */
function listRows(document, list, type, existing) {
  const rows = [];
  const has = (label) => existing.some((r) => r[0] === label) || rows.some((r) => r[0] === label);
  [...list.children].forEach((li) => {
    const labelEl = li.querySelector('.tribe-events-meta-label');
    let label = labelEl ? clean(labelEl.textContent).replace(/:$/, '') : '';
    const valueEl = li.querySelector('.tribe-events-meta-value') || li;
    if (li.matches('.tribe-venue, .tribe-organizer') || (!label && (type === 'venue' || type === 'organizer') && !li.querySelector('address, .tribe-venue-url, .tribe-organizer-url') && !has(type === 'venue' ? 'Venue' : 'Organizer'))) {
      label = type === 'organizer' ? 'Organizer' : 'Venue';
    } else if (li.matches('.tribe-venue-location') || li.querySelector('address')) {
      const parts = [...li.querySelectorAll('.tribe-street-address, .tribe-locality, .tribe-region, .tribe-postal-code, .tribe-country-name')]
        .map((x) => clean(x.textContent)).filter(Boolean);
      const street = parts.length ? parts : [clean(li.textContent.replace(/\+\s*Google Map/i, ''))];
      if (street.join('')) rows.push(['Address', street.join(', ')]);
      return;
    } else if (!label && li.querySelector('.tribe-venue-url a[href], .tribe-organizer-url a[href]')) {
      label = type === 'organizer' ? 'Organizer Website' : 'Venue Website';
    }
    if (!label) return;
    label = normalizeLabel(label, type, null);
    if (/^event categor/i.test(label)) label = 'Event Categories';
    const value = valueOf(document, valueEl);
    if (typeof value !== 'string' || value) rows.push([label, value]);
  });
  return rows;
}

function metaRows(document, element) {
  const rows = [];
  const groups = element.querySelectorAll('.tribe-events-meta-group');
  const scopes = groups.length ? [...groups] : [...element.querySelectorAll('dl')];
  scopes.forEach((g) => {
    const type = groupLabel(g);
    const list = g.querySelector('ul.tribe-events-meta-list');
    if (list) {
      rows.push(...listRows(document, list, type, rows));
      const gmap = g.querySelector('a.tribe-events-gmap[href]');
      if (gmap && !rows.some((r) => r[0] === 'Map')) rows.push(['Map', linkEl(document, gmap.getAttribute('href'), 'Google Map')]);
      return;
    }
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

/** 'Add to calendar' links of a single event (tribe subscribe dropdown). */
function calendarRow(document, root) {
  const links = [...root.querySelectorAll('.tribe-events-c-subscribe-dropdown__list-item-link[href]')];
  if (!links.length) return null;
  const p = document.createElement('p');
  links.forEach((a, i) => {
    if (i > 0) p.append(document.createElement('br'));
    p.append(linkEl(document, a.getAttribute('href'), a.textContent));
  });
  return ['Add to Calendar', p];
}

export default function parse(element, { document }) {
  const cells = [];

  // Single event page: one event-details block from the meta section, plus the 'Add to calendar'
  // links and the previous/next bar (#tribe-events-footer). The catalog's other event-details
  // pieces on these pages (schedule line, footer bar) are left to this call: the schedule line
  // stays default content under the title, the footer bar is folded in here.
  const single = element.closest('#tribe-events-content.tribe-events-single');
  let secondaries = [];
  if (single && element.matches('.tribe-events-event-meta')) {
    const metas = [...(element.parentElement || single).querySelectorAll(':scope > .tribe-events-event-meta')];
    // the venue/organizer may sit in a second meta section (.secondary): one block for both
    if (metas.length > 1 && metas[0] !== element) return;
    secondaries = metas.slice(1);
  }
  if (single) {
    if (!element.matches('.tribe-events-event-meta')) {
      if (element.matches('#tribe-events-footer, #tribe-events-header') && single.querySelector('.tribe-events-event-meta')) return;
      if (!element.matches('#tribe-events-footer, #tribe-events-header')) return;
    }
  }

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
  secondaries.forEach((sec) => {
    meta.push(...metaRows(document, sec).filter((r) => !meta.some((m) => m[0] === r[0] && r[0] === 'Map')));
    sec.remove();
  });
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

  let navRoot = element;
  if (single && element.matches('.tribe-events-event-meta')) {
    const post = element.parentElement || single;
    const sub = post.querySelector('.tribe-events-c-subscribe-dropdown__container, .tribe-events-c-subscribe-dropdown');
    const cal = calendarRow(document, post);
    if (cal) cells.push(cal);
    const wrapper = sub && (sub.closest('.tribe-events.tribe-common') || sub);
    if (wrapper && !wrapper.contains(element)) wrapper.remove();
    navRoot = single.querySelector('#tribe-events-footer') || element;
  }
  cells.push(...navRows(document, navRoot));
  if (navRoot !== element) navRoot.remove();

  if (!cells.length) return;
  // a single event's meta section is the details | venue | map panel look
  const name = single && element.matches('.tribe-events-event-meta') ? 'event-details (panel-venue-map)' : 'event-details';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
