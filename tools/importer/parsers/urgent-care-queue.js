/* eslint-disable */
/* global WebImporter */

/**
 * urgent-care-queue parser.
 * Source: homepage MedPoint carousel div.medpoint-locations (slick; clones skipped) with one
 * div.medpoint-location.location-<id> per clinic:
 *   .medpoint-title > a (name, ClockwiseMD /hospitals/<id>/visits/new link)
 *   .walk-in-people  -> LIVE queue count, not copied (the block fetches it from ClockwiseMD)
 *   .location-hours  -> 'Today's Hours: …' snapshot, kept as the card's hours list line
 *   .pills a         -> Save My Spot / Video Visit / Call / Directions (Font Awesome <i> dropped)
 * Rows (blocks/urgent-care-queue README): one per location:
 *   [name heading (linked) + hours list] | [action links, one per paragraph]
 * The clinic id is read by the block from the /hospitals/<id> link, so no id cell is emitted
 * unless no such link exists (then the location-<id> class / data-id supplies it).
 * No config rows: the source shows no endpoint/label values beyond the block defaults.
 */

function clean(t) {
  return (t || '').replace(/\s+/g, ' ').trim();
}

function textWithoutIcons(el) {
  const clone = el.cloneNode(true);
  clone.querySelectorAll('i, svg, img').forEach((n) => n.remove());
  return clean(clone.textContent);
}

function linkPara(document, a) {
  const p = document.createElement('p');
  const out = document.createElement('a');
  out.href = a.getAttribute('href');
  out.textContent = textWithoutIcons(a);
  p.append(out);
  return p;
}

function clinicIdOf(loc) {
  const holder = loc.querySelector('[data-id]');
  if (holder && /^\d+$/.test(holder.getAttribute('data-id'))) return holder.getAttribute('data-id');
  const m = (loc.className || '').match(/\blocation-(\d+)\b/);
  return m ? m[1] : '';
}

export default function parse(element, { document }) {
  const locations = [...element.querySelectorAll('.medpoint-location')]
    .filter((l) => !l.closest('.slick-cloned'));

  const cells = [];
  locations.forEach((loc) => {
    const titleEl = loc.querySelector('.medpoint-title');
    const name = titleEl ? textWithoutIcons(titleEl) : '';
    if (!name) return;
    const titleLink = titleEl.querySelector('a[href]');
    const h = document.createElement('h3');
    if (titleLink) {
      const a = document.createElement('a');
      a.href = titleLink.getAttribute('href');
      a.textContent = name;
      h.append(a);
    } else {
      h.textContent = name;
    }
    const body = [h];

    const hoursEl = loc.querySelector('.location-hours');
    const hours = hoursEl ? textWithoutIcons(hoursEl) : '';
    if (hours) {
      const ul = document.createElement('ul');
      const li = document.createElement('li');
      const m = hours.match(/^([^:]*hours\s*:)\s*(.*)$/i);
      if (m) {
        const strong = document.createElement('strong');
        strong.textContent = m[1];
        li.append(strong, ` ${m[2]}`);
      } else {
        li.textContent = hours;
      }
      ul.append(li);
      body.push(ul);
    }

    const actions = [...loc.querySelectorAll('.pills a[href], .location-ctas a[href]')]
      .filter((a, i, all) => all.indexOf(a) === i && textWithoutIcons(a))
      .map((a) => linkPara(document, a));

    const row = [body, actions.length ? actions : ''];
    const hasHospitalLink = [titleLink, ...loc.querySelectorAll('a[href]')]
      .some((a) => a && /hospitals\/\d+/.test(a.getAttribute('href') || ''));
    if (!hasHospitalLink) {
      const id = clinicIdOf(loc);
      if (id) row.push(id);
    }
    cells.push(row);
  });

  if (!cells.length) return;

  // the wait line's wording is source content; its number is live data: keep the wording as the
  // block's Wait Label template ({count} = live ClockwiseMD queue) instead of a stale count
  const wait = [...element.querySelectorAll('.medpoint-location .walk-in-people')]
    .filter((w) => !w.closest('.slick-cloned'))
    .map((w) => textWithoutIcons(w))
    .find((t) => /\d/.test(t));
  if (wait) {
    const label = wait.replace(/\d+/, '{count}');
    if (label.includes('{count}')) cells.unshift(['Wait Label', label]);
  }

  // even table: pad rows to the widest row
  const width = Math.max(...cells.map((r) => r.length));
  cells.forEach((r) => { while (r.length < width) r.push(''); });
  const block = WebImporter.Blocks.createBlock(document, { name: 'urgent-care-queue', cells });
  element.replaceWith(block);
}
