/* eslint-disable */
/* global WebImporter */

/**
 * location-info parser (Yext Pages location hero: div.Hero-row with two div.Hero-col).
 * Row 1: cell 1 = details (h3 title, phone link, address, directions link);
 *        cell 2 = h3 "Hours".
 * Then one Day | Hours row per rendered hours-table row (the block builds the table).
 * Fallback: rows built from the data-days JSON on .js-hours-table.
 */
const clean = (t) => (t || '').replace(/\s+/g, ' ').trim();

const DAY_ABBR = {
  MONDAY: 'Mon', TUESDAY: 'Tue', WEDNESDAY: 'Wed', THURSDAY: 'Thu',
  FRIDAY: 'Fri', SATURDAY: 'Sat', SUNDAY: 'Sun',
};
const DAY_ORDER = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

function fmtTime(n) {
  const h24 = Math.floor(n / 100);
  const m = n % 100;
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h}:${String(m).padStart(2, '0')} ${ampm}`;
}

function hoursFromJson(wrapper) {
  if (!wrapper) return [];
  let days;
  try {
    days = JSON.parse(wrapper.getAttribute('data-days') || '[]');
  } catch (e) {
    return [];
  }
  if (!Array.isArray(days)) return [];
  return days
    .filter((d) => d && DAY_ABBR[`${d.day}`.toUpperCase()])
    .sort((a, b) => DAY_ORDER.indexOf(`${a.day}`.toUpperCase()) - DAY_ORDER.indexOf(`${b.day}`.toUpperCase()))
    .map((d) => {
      const intervals = Array.isArray(d.intervals) ? d.intervals : [];
      let text;
      if (d.isClosed || !intervals.length) text = 'Closed';
      else if (intervals.length === 1 && intervals[0].start === 0 && intervals[0].end === 2359) text = 'Open 24 Hours';
      else text = intervals.map((i) => `${fmtTime(i.start)} - ${fmtTime(i.end)}`).join(', ');
      return [DAY_ABBR[`${d.day}`.toUpperCase()], text];
    });
}

export default function parse(element, { document }) {
  const cols = [...element.querySelectorAll(':scope > .Hero-col')];
  const detailsCol = cols.find((c) => c.querySelector('.Hero-phoneWrapper, .Hero-addressWrapper, .Address, a[href^="tel:"]')) || cols[0] || element;
  const hoursCol = cols.find((c) => c !== detailsCol && c.querySelector('.c-hours, .js-hours-table, table'))
    || cols.find((c) => c !== detailsCol) || null;

  // cell 1: location details
  const details = [];
  const title = clean(detailsCol.querySelector('.Hero-colTitle')?.textContent);
  if (title) {
    const h = document.createElement('h3');
    h.textContent = title;
    details.push(h);
  }

  const tel = detailsCol.querySelector('a[href^="tel:"]');
  if (tel && clean(tel.textContent)) {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = tel.getAttribute('href');
    a.textContent = clean(tel.textContent);
    p.append(a);
    details.push(p);
  }

  const addr = detailsCol.querySelector('address, .Address-content');
  if (addr) {
    const field = (cls) => clean(addr.querySelector(`.${cls}`)?.textContent);
    const line1 = field('Address-line1');
    const line2 = field('Address-line2');
    const city = field('Address-city');
    const region = field('Address-region');
    const postal = field('Address-postalCode');
    const street = [line1, line2].filter(Boolean).join(', ');
    const regionPostal = [region, postal].filter(Boolean).join(' ');
    const locality = [city, regionPostal].filter(Boolean).join(', ');
    if (street || locality) {
      const p = document.createElement('p');
      if (street) p.append(document.createTextNode(locality ? `${street},` : street));
      if (street && locality) p.append(document.createElement('br'));
      if (locality) p.append(document.createTextNode(locality));
      details.push(p);
    }
  }

  const dir = detailsCol.querySelector('a.Hero-directions, a[href*="maps.google"], a[href*="google.com/maps"]');
  if (dir && dir !== tel) {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = dir.getAttribute('href');
    a.textContent = clean(dir.textContent) || 'Get Directions';
    // source renders it as the primary (orange) button
    const strong = document.createElement('strong');
    strong.append(a);
    p.append(strong);
    details.push(p);
  }

  // cell 2: hours heading
  const hoursCell = [];
  let dayRows = [];
  if (hoursCol) {
    const hTitle = clean(hoursCol.querySelector('.Hero-colTitle')?.textContent) || 'Hours';
    const h = document.createElement('h3');
    h.textContent = hTitle;
    hoursCell.push(h);

    dayRows = [...hoursCol.querySelectorAll('tr.c-hours-details-row')]
      .map((tr) => {
        const day = clean(tr.querySelector('.c-hours-details-row-day')?.textContent);
        const intervals = tr.querySelector('.c-hours-details-row-intervals');
        let text = '';
        if (intervals) {
          const parts = [...intervals.querySelectorAll('.c-hours-details-row-intervals-instance')]
            .map((s) => clean(s.textContent)).filter(Boolean);
          text = parts.length ? parts.join(', ') : clean(intervals.textContent);
        }
        return [day, text];
      })
      .filter(([day, text]) => day && text);
    if (!dayRows.length) dayRows = hoursFromJson(hoursCol.querySelector('.js-hours-table, [data-days]'));
    if (!dayRows.length) hoursCell.length = 0; // no hours at all: omit the heading
  }

  const cells = [];
  cells.push([details.length ? details : '', hoursCell.length ? hoursCell : '']);
  dayRows.forEach(([day, text]) => cells.push([day, text]));

  const block = WebImporter.Blocks.createBlock(document, { name: 'location-info', cells });
  element.replaceWith(block);
}
