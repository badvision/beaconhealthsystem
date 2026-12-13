import { readKeyValueRows } from '../../scripts/query-index.js';
import { wiringHandle } from '../../scripts/wiring.js';
import { sortByZip, zipFromText, zipOf } from '../../scripts/location.js';

/*
 * Wire Blocks (registers as `urgent-care-queue-<n>`):
 *   input `location` {zip}: clinics are re-ordered nearest-first. Each clinic's ZIP comes
 *   from its Directions link (or address text); ZIP proximity is an approximation (see
 *   scripts/location.js). An empty ZIP restores the authored order.
 */
export const wiringPorts = { inputs: ['location'], outputs: [] };

/** A clinic card's ZIP: Directions/maps link first, then the card text. */
export function clinicZip(slide) {
  const maps = [...slide.querySelectorAll('a[href]')]
    .find((a) => /maps|direction/i.test(`${a.getAttribute('href')} ${a.textContent}`));
  return (maps && zipFromText(maps.getAttribute('href'))) || zipFromText(slide.textContent);
}

const DEFAULT_ENDPOINT = 'https://api.clockwisemd.com/v1/hospitals/{id}/waits';
let instance = 0;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

/** Finds a ClockwiseMD clinic id in a card: explicit id cell or a /hospitals/<id> link. */
function findClinicId(slide) {
  const idCell = [...slide.querySelectorAll(':scope > div')]
    .find((c) => /^(clinic\s*id:?\s*)?\d+$/i.test(c.textContent.trim()) && !c.querySelector('a'));
  if (idCell) {
    const id = idCell.textContent.replace(/\D/g, '');
    idCell.remove();
    return id;
  }
  const link = [...slide.querySelectorAll('a[href]')].find((a) => /hospitals\/\d+/.test(a.href));
  return link ? link.href.match(/hospitals\/(\d+)/)[1] : '';
}

/** Reads a queue count from a loosely-shaped ClockwiseMD payload. */
export function parseQueue(json) {
  if (json === null || json === undefined) return null;
  if (typeof json === 'number') return json;
  const keys = ['queue_length', 'current_queue_length', 'patients_in_line', 'people_in_line', 'count'];
  const stack = [json];
  while (stack.length) {
    const node = stack.shift();
    if (node && typeof node === 'object') {
      const key = keys.find((k) => node[k] !== undefined && Number.isFinite(Number(node[k])));
      if (key) return Number(node[key]);
      stack.push(...Object.values(node));
    }
  }
  return null;
}

async function loadWait(slide, id, config) {
  const line = slide.querySelector('.urgent-care-queue-wait');
  if (!line || !id) return;
  const template = config['wait-endpoint'] || config.endpoint || DEFAULT_ENDPOINT;
  try {
    const resp = await fetch(template.replace('{id}', encodeURIComponent(id)));
    if (!resp.ok) return;
    const count = parseQueue(await resp.json());
    if (count === null) return;
    const label = config['wait-label'] || 'Walk-in {count} People in line';
    const [before, after] = label.split('{count}');
    line.replaceChildren(document.createTextNode(before || ''));
    line.append(el('strong', 'urgent-care-queue-count', `${count}${after || ''}`));
    line.hidden = false;
  } catch (e) {
    // no data: keep the wait-time line hidden
  }
}

function decorateCard(slide) {
  slide.querySelectorAll(':scope > div').forEach((cell) => {
    const links = [...cell.querySelectorAll('a[href]')];
    const allButtons = links.length && links.every((a) => a.closest('p, li')?.textContent.trim() === a.textContent.trim());
    cell.className = allButtons && !cell.querySelector('h1, h2, h3, h4, h5, h6')
      ? 'urgent-care-queue-actions'
      : 'urgent-care-queue-card-body';
  });
  // only the actions cell holds pills; the heading link stays a plain title link
  slide.querySelectorAll('.urgent-care-queue-actions a[href]').forEach((a) => {
    const href = a.getAttribute('href') || '';
    const text = a.textContent.toLowerCase();
    let action = '';
    // video first: Video Visit links also point at clockwisemd.com
    if (/video|virtual/.test(text)) action = 'video';
    else if (/save|spot|clockwise/.test(text + href)) action = 'save';
    else if (href.startsWith('tel:') || /call/.test(text)) action = 'call';
    else if (/direction|maps/.test(text + href)) action = 'directions';
    if (action) a.classList.add('urgent-care-queue-action', `urgent-care-queue-action-${action}`);
  });
  const body = slide.querySelector('.urgent-care-queue-card-body') || slide.querySelector(':scope > div');
  if (body) {
    const wait = el('p', 'urgent-care-queue-wait');
    wait.hidden = true;
    wait.setAttribute('aria-live', 'polite');
    const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading) heading.after(wait);
    else body.prepend(wait);
  }
}

function setupCarousel(block, slidesList, id) {
  const slides = [...slidesList.children];
  if (slides.length < 2) return;
  const nav = el('div', 'urgent-care-queue-navigation-buttons');
  const prev = el('button', 'slide-prev');
  const next = el('button', 'slide-next');
  prev.type = 'button';
  next.type = 'button';
  prev.setAttribute('aria-label', 'Previous location');
  next.setAttribute('aria-label', 'Next location');
  prev.setAttribute('aria-controls', id);
  next.setAttribute('aria-controls', id);
  nav.append(prev, next);

  const dots = el('div', 'urgent-care-queue-dots');
  dots.setAttribute('role', 'group');
  dots.setAttribute('aria-label', 'Location pages');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const scrollToLeft = (left) => slidesList.scrollTo({ left, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  const step = () => slides[1].offsetLeft - slides[0].offsetLeft;
  const maxScroll = () => slidesList.scrollWidth - slidesList.clientWidth;

  const go = (dir) => {
    const maxLeft = maxScroll();
    let left = slidesList.scrollLeft + dir * step();
    if (left > maxLeft + 1) left = 0;
    if (left < -1) left = maxLeft;
    scrollToLeft(left);
  };
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));

  const updateDots = () => {
    const s = step();
    const active = s > 0 ? Math.round(slidesList.scrollLeft / s) : 0;
    [...dots.children].forEach((dot, i) => {
      if (i === active) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  };

  // one dot per scroll position (slides minus visible cards, plus one)
  const renderDots = () => {
    const s = step();
    const maxLeft = maxScroll();
    const count = s > 0 && maxLeft > 1 ? Math.round(maxLeft / s) + 1 : 1;
    if (dots.children.length !== count) {
      dots.replaceChildren(...Array.from({ length: count }, (_, i) => {
        const dot = el('button', '', String(i + 1));
        dot.type = 'button';
        dot.dataset.index = i;
        dot.setAttribute('aria-controls', id);
        return dot;
      }));
    }
    dots.hidden = count < 2;
    nav.hidden = count < 2;
    updateDots();
  };

  dots.addEventListener('click', (e) => {
    const dot = e.target.closest('button[data-index]');
    if (dot) scrollToLeft(Number(dot.dataset.index) * step());
  });

  let ticking = false;
  slidesList.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      updateDots();
    });
  }, { passive: true });
  new ResizeObserver(renderDots).observe(slidesList);

  const visibility = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const visible = entry.intersectionRatio >= 0.5;
      entry.target.setAttribute('aria-hidden', !visible);
      entry.target.querySelectorAll('a, button').forEach((c) => {
        if (visible) c.removeAttribute('tabindex');
        else c.setAttribute('tabindex', '-1');
      });
    });
  }, { root: slidesList, threshold: [0, 0.5, 1] });
  slides.forEach((s) => visibility.observe(s));
  block.querySelector('.urgent-care-queue-slides-container').append(nav, dots);
  renderDots();
}

export default function decorate(block) {
  instance += 1;
  const wire = wiringHandle(block, 'urgent-care-queue', wiringPorts);
  const bus = window.hlx && window.hlx.blockBus;
  const { config, rest } = readKeyValueRows(block);
  const id = `urgent-care-queue-${instance}`;
  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'Carousel');
  if (!block.getAttribute('aria-label')) block.setAttribute('aria-label', config.label || 'Urgent care locations');

  const container = el('div', 'urgent-care-queue-slides-container');
  const slidesList = el('ul', 'urgent-care-queue-slides');
  slidesList.id = id;

  const pending = [];
  rest.forEach((row, idx) => {
    if (!row.textContent.trim() && !row.querySelector('a, picture')) return;
    const slide = el('li', 'urgent-care-queue-slide');
    slide.dataset.slideIndex = idx;
    while (row.firstElementChild) slide.append(row.firstElementChild);
    const clinicId = findClinicId(slide);
    decorateCard(slide);
    if (clinicId) slide.dataset.clinicId = clinicId;
    const heading = slide.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading) {
      if (!heading.id) heading.id = `${id}-slide-${idx}-title`;
      slide.setAttribute('aria-labelledby', heading.id);
    }
    slidesList.append(slide);
    pending.push([slide, clinicId]);
  });

  container.append(slidesList);
  block.replaceChildren(container);
  setupCarousel(block, slidesList, id);

  // wait-time data layer is non-blocking
  pending.forEach(([slide, clinicId]) => loadWait(slide, clinicId, config));

  const authored = [...slidesList.children];
  authored.forEach((slide) => { slide.dataset.zip = clinicZip(slide); });
  if (bus) {
    wire.on('location', (value) => {
      const ordered = sortByZip(authored, zipOf(value), (slide) => slide.dataset.zip);
      if (ordered.every((slide, i) => slide === slidesList.children[i])) return;
      slidesList.append(...ordered);
      slidesList.scrollTo({ left: 0 });
    });
  }
}
