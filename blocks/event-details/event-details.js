import { createOptimizedPicture } from '../../scripts/aem.js';

/* label (first cell) -> group. Unknown labels fall into "details". */
const GROUPS = {
  venue: ['venue', 'location', 'address', 'venue-website', 'venue-phone', 'directions'],
  organizer: ['organizer', 'organizer-phone', 'organizer-email', 'organizer-website', 'contact'],
  map: ['map', 'map-link', 'map-image'],
  register: ['register', 'registration', 'tickets', 'rsvp', 'sign-up'],
  calendar: ['add-to-calendar', 'calendar', 'export'],
  prev: ['previous', 'prev', 'previous-event'],
  next: ['next', 'next-event'],
};

const GROUP_TITLES = {
  details: 'Details',
  venue: 'Venue',
  organizer: 'Organizer',
};

function toKey(text) {
  return text.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function groupFor(key) {
  const found = Object.entries(GROUPS).find(([, keys]) => keys.includes(key));
  return found ? found[0] : 'details';
}

/** A first cell counts as a label when it is short plain text. */
function isLabelCell(cell) {
  const text = cell.textContent.trim();
  return text && text.length <= 40 && !cell.querySelector('a, picture, img, h1, h2, h3, h4, h5, h6, ul, ol');
}

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

function buildNavLink(link, direction) {
  if (!link) return null;
  const a = document.createElement('a');
  a.href = link.href;
  a.className = `event-details-${direction}`;
  a.rel = direction === 'prev' ? 'prev' : 'next';
  const label = document.createElement('span');
  label.className = 'event-details-nav-label';
  label.textContent = link.textContent.trim().replace(/^[«‹<]\s*|\s*[»›>]$/g, '');
  a.append(label);
  return a;
}

/** Rows made only of 1-2 links whose text starts/ends with arrows act as prev/next nav. */
function arrowNav(row) {
  const links = [...row.querySelectorAll('a[href]')];
  if (!links.length || links.length > 2) return null;
  const text = row.textContent.trim();
  if (links.map((l) => l.textContent).join('').replace(/\s/g, '').length < text.replace(/\s/g, '').length) return null;
  const result = {};
  links.forEach((l, i) => {
    const t = l.textContent.trim();
    if (/^[«‹<]/.test(t)) result.prev = l;
    else if (/[»›>]$/.test(t)) result.next = l;
    else if (links.length === 2) result[i === 0 ? 'prev' : 'next'] = l;
  });
  return result.prev || result.next ? result : null;
}

/** Google Maps query link (maps.google.com/maps?q=...) -> lazy embedded map iframe. */
function mapEmbed(href) {
  let url;
  try {
    url = new URL(href);
  } catch (e) {
    return null;
  }
  const q = url.searchParams.get('q');
  if (!q || !/(^|\.)google\.[a-z.]+$/.test(url.hostname)) return null;
  const iframe = document.createElement('iframe');
  iframe.src = `https://maps.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;
  iframe.title = `Map: ${q}`;
  iframe.loading = 'lazy';
  iframe.referrerPolicy = 'no-referrer-when-downgrade';
  return iframe;
}

/**
 * Event details: date/time/venue/registration facts plus previous/next event links.
 * @param {Element} block The block element
 */
export default function decorate(block) {
  const groups = {
    details: [],
    venue: [],
    organizer: [],
    map: [],
    register: [],
    calendar: [],
    prev: null,
    next: null,
  };
  const intro = document.createElement('div');
  intro.className = 'event-details-intro';

  [...block.children].forEach((row) => {
    const cells = [...row.children];
    if (cells.length >= 2 && isLabelCell(cells[0])) {
      const key = toKey(cells[0].textContent);
      const group = groupFor(key);
      const value = cells.slice(1);
      if (group === 'prev' || group === 'next') {
        groups[group] = buildNavLink(value[0] && value[0].querySelector('a[href]'), group);
        return;
      }
      groups[group].push({ label: cells[0].textContent.trim(), key, value });
      return;
    }
    const nav = arrowNav(row);
    if (nav) {
      if (nav.prev) groups.prev = buildNavLink(nav.prev, 'prev');
      if (nav.next) groups.next = buildNavLink(nav.next, 'next');
      return;
    }
    cells.forEach((cell) => {
      if (cell.textContent.trim() || cell.querySelector('picture, img, iframe')) {
        intro.append(...cell.childNodes);
      }
    });
  });

  const panels = document.createElement('div');
  panels.className = 'event-details-panels';

  ['details', 'venue', 'organizer'].forEach((name) => {
    if (!groups[name].length) return;
    const section = document.createElement('section');
    section.className = `event-details-${name}`;
    const title = document.createElement('h2');
    title.className = 'event-details-title';
    // "Venue" / "Organizer" rows carry the name: keep group title generic
    title.textContent = GROUP_TITLES[name];
    section.append(title);
    const dl = document.createElement('dl');
    groups[name].forEach(({ label, key, value }) => {
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.dataset.field = key;
      value.forEach((v) => dd.append(...v.childNodes));
      dl.append(dt, dd);
    });
    section.append(dl);
    panels.append(section);
  });

  if (groups.map.length) {
    const map = document.createElement('div');
    map.className = 'event-details-map';
    let href;
    const media = [];
    groups.map.forEach(({ value }) => value.forEach((v) => {
      const link = v.querySelector('a[href]');
      if (link && !href) href = link.href;
      const pic = v.querySelector('picture, img');
      if (pic) media.push(pic.closest('picture') || pic);
    }));
    if (media.length && href) {
      const a = document.createElement('a');
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener';
      a.setAttribute('aria-label', 'Open map');
      a.append(media[0]);
      map.append(a);
    } else if (media.length) {
      map.append(media[0]);
    } else if (href) {
      const a = document.createElement('a');
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = 'View map';
      const embed = mapEmbed(href);
      if (embed) map.append(embed);
      map.append(a);
    }
    if (map.children.length) panels.append(map);
  }

  const register = document.createElement('div');
  register.className = 'event-details-register';
  groups.register.forEach(({ label, value }) => {
    value.forEach((v) => {
      v.querySelectorAll('a[href]').forEach((a) => {
        if (!a.textContent.trim()) a.textContent = label;
        a.classList.add('button');
        register.append(a);
      });
      if (!v.querySelector('a[href]') && v.textContent.trim()) {
        const p = document.createElement('p');
        p.append(...v.childNodes);
        register.append(p);
      }
    });
  });

  // 'Add to calendar' links (Google Calendar, iCalendar, Outlook ...) as one labelled link row
  const calendar = document.createElement('details');
  calendar.className = 'event-details-calendar';
  const calLinks = groups.calendar.flatMap(({ value }) => value.flatMap((v) => [...v.querySelectorAll('a[href]')]));
  if (calLinks.length) {
    const label = document.createElement('summary');
    label.className = 'event-details-calendar-label';
    label.textContent = groups.calendar[0].label;
    const list = document.createElement('ul');
    calLinks.forEach((a) => {
      const li = document.createElement('li');
      a.target = '_blank';
      a.rel = 'noopener';
      li.append(a);
      list.append(li);
    });
    calendar.append(label, list);
  }

  const children = [];
  if (intro.childNodes.length) children.push(intro);
  if (calendar.children.length) children.push(calendar);
  if (panels.children.length) children.push(panels);
  if (register.children.length) children.push(register);

  if (groups.prev || groups.next) {
    const nav = document.createElement('nav');
    nav.className = 'event-details-nav';
    nav.setAttribute('aria-label', 'Event navigation');
    if (groups.prev) nav.append(groups.prev);
    if (groups.next) nav.append(groups.next);
    children.push(nav);
  }

  block.replaceChildren(...children);
  optimizeImages(block);
}
