import { createOptimizedPicture } from '../../scripts/aem.js';
import { readKeyValueRows } from '../../scripts/query-index.js';
import {
  yextSettings, yextQuery, formatAddress, entityUrl,
} from '../../scripts/yext.js';
import { wiringHandle } from '../../scripts/wiring.js';
import { sortByZip, zipFromText, zipOf } from '../../scripts/location.js';

/*
 * Wire Blocks (registers as `location-cards-<n>`):
 *   input `location` {zip}: cards are re-ordered nearest-first (ZIP proximity, see
 *   scripts/location.js); an empty ZIP restores the authored / Yext order.
 */
export const wiringPorts = { inputs: ['location'], outputs: [] };

const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function to12h(hhmm) {
  const [h, m] = `${hhmm}`.split(':').map(Number);
  if (!Number.isFinite(h)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 || 12;
  return `${hour}:${`${m || 0}`.padStart(2, '0')} ${suffix}`;
}

/**
 * Summarizes today's opening state from Yext hours.
 * @param {object} hours Yext hours object
 * @returns {string}
 */
function hoursStatus(hours) {
  if (!hours) return '';
  const now = new Date();
  const today = hours[DAYS[now.getDay()]];
  const intervals = today?.openIntervals || [];
  if (intervals.some((i) => i.start === '00:00' && /^23:59|^00:00/.test(i.end))) return 'Open 24 Hours';
  const minutes = now.getHours() * 60 + now.getMinutes();
  const toMin = (t) => {
    const [h, m] = `${t}`.split(':').map(Number);
    return h * 60 + (m || 0);
  };
  if (!today?.isClosed) {
    const open = intervals.find((i) => minutes >= toMin(i.start) && minutes < toMin(i.end));
    if (open) return `Open - Closes at ${to12h(open.end)}`;
    const later = intervals.find((i) => minutes < toMin(i.start));
    if (later) return `Closed - Opens at ${to12h(later.start)}`;
  }
  for (let d = 1; d <= 7; d += 1) {
    const next = hours[DAYS[(now.getDay() + d) % 7]];
    if (next && !next.isClosed && next.openIntervals?.length) {
      return `Closed - Opens at ${to12h(next.openIntervals[0].start)}`;
    }
  }
  return 'Closed';
}

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

/** Builds a card from an authored row (image cell optional, content cell(s)). */
function cardFromRow(row) {
  const li = el('li', 'location-cards-card');
  [...row.children].forEach((cell) => {
    if (!cell.textContent.trim() && !cell.querySelector('picture, img')) return;
    const onlyImage = cell.querySelector('picture') && !cell.textContent.trim();
    cell.className = onlyImage ? 'location-cards-card-image' : 'location-cards-card-body';
    li.append(cell);
  });
  return li.children.length ? li : null;
}

/** Builds a card from a Yext entity. */
function cardFromEntity(result, labels) {
  const data = result.data || result;
  const li = el('li', 'location-cards-card');
  const body = el('div', 'location-cards-card-body');
  const photo = data.photoGallery?.[0]?.image?.url || data.c_cardImage?.url;
  if (photo) {
    const imageCell = el('div', 'location-cards-card-image');
    const img = el('img');
    img.src = photo;
    img.alt = data.name || '';
    img.loading = 'lazy';
    imageCell.append(img);
    li.append(imageCell);
  }
  const url = entityUrl(data);
  const title = el('h3', 'location-cards-name');
  if (url) {
    const a = el('a', '', data.name || '');
    a.href = url;
    title.append(a);
  } else {
    title.textContent = data.name || '';
  }
  body.append(title);
  const addressLines = formatAddress(data.address);
  if (addressLines[0]) body.append(el('p', 'location-cards-street', addressLines[0]));
  const status = hoursStatus(data.hours);
  if (status) body.append(el('p', 'location-cards-hours', status));
  const details = el('ul', 'location-cards-details');
  if (data.mainPhone) {
    const li2 = el('li', 'location-cards-phone');
    const a = el('a', '', data.mainPhone.replace(/^\+1(\d{3})(\d{3})(\d{4})$/, '$1-$2-$3'));
    a.href = `tel:${data.mainPhone}`;
    li2.append(a);
    details.append(li2);
  }
  if (addressLines.length) {
    const li3 = el('li', 'location-cards-address');
    addressLines.forEach((line, i) => {
      if (i) li3.append(document.createElement('br'));
      li3.append(document.createTextNode(line));
    });
    details.append(li3);
  }
  if (details.children.length) body.append(details);
  if (url) {
    const p = el('p', 'location-cards-cta');
    const a = el('a', '', labels.learnMore);
    a.href = url;
    p.append(a);
    body.append(p);
  }
  li.append(body);
  li.dataset.zip = data.address?.postalCode || '';
  return li;
}

/** Re-orders the cards nearest-first to a ZIP (authored order when there is none). */
function orderCards(track, zip) {
  const cards = [...track.children];
  const original = [...cards].sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order));
  const ordered = sortByZip(original, zip, (card) => card.dataset.zip);
  if (ordered.every((card, i) => card === cards[i])) return;
  track.append(...ordered);
  track.scrollTo({ left: 0 });
}

function setupScroller(block, track) {
  const prev = el('button', 'location-cards-prev');
  const next = el('button', 'location-cards-next');
  prev.type = 'button';
  next.type = 'button';
  prev.setAttribute('aria-label', 'Previous locations');
  next.setAttribute('aria-label', 'Next locations');
  const step = (dir) => {
    const card = track.querySelector('.location-cards-card');
    const width = card ? card.getBoundingClientRect().width : track.clientWidth;
    track.scrollBy({ left: dir * width, behavior: 'smooth' });
  };
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  const update = () => {
    const overflow = track.scrollWidth > track.clientWidth + 1;
    block.classList.toggle('location-cards-overflow', overflow);
    prev.disabled = track.scrollLeft <= 0;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
  };
  track.addEventListener('scroll', update, { passive: true });
  if (window.ResizeObserver) new ResizeObserver(update).observe(track);
  block.append(prev, next);
  update();
}

export default async function decorate(block) {
  const wire = wiringHandle(block, 'location-cards', wiringPorts);
  const bus = window.hlx && window.hlx.blockBus;
  const { config, rest } = readKeyValueRows(block);
  const settings = yextSettings(config, { verticalKey: 'locations', limit: 12 });
  const labels = { learnMore: config['learn-more-label'] || 'Learn More' };

  const track = el('ul', 'location-cards-list');
  track.setAttribute('role', 'list');
  rest.forEach((row) => {
    const card = cardFromRow(row);
    if (card) track.append(card);
  });
  optimizeImages(track);
  block.replaceChildren(track);

  if (settings.apiKey && settings.experienceKey) {
    block.setAttribute('aria-busy', 'true');
    try {
      const extra = {};
      if (config.filters) extra.filters = config.filters;
      const { results } = await yextQuery(settings, config.query || config.input || '', extra);
      if (results.length) {
        track.replaceChildren(...results.map((r) => cardFromEntity(r, labels)));
      }
    } catch (e) {
      // keep authored fallback cards
      // eslint-disable-next-line no-console
      console.warn('location-cards: Yext request failed', e);
    }
    block.removeAttribute('aria-busy');
  }

  if (!track.children.length) {
    block.append(el('p', 'location-cards-empty', config['empty-message'] || 'No locations found.'));
  }
  [...track.children].forEach((card, i) => {
    card.dataset.order = i;
    if (!card.dataset.zip) card.dataset.zip = zipFromText(card.textContent);
  });
  setupScroller(block, track);
  if (bus) wire.on('location', (value) => orderCards(track, zipOf(value)));
}
