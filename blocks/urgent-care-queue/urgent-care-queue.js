import { readKeyValueRows } from '../../scripts/query-index.js';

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
  slide.querySelectorAll('a[href]').forEach((a) => {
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

  const go = (dir) => {
    const { width } = slides[0].getBoundingClientRect();
    const gap = parseFloat(getComputedStyle(slidesList).columnGap) || 0;
    const maxLeft = slidesList.scrollWidth - slidesList.clientWidth;
    let left = slidesList.scrollLeft + dir * (width + gap);
    if (left > maxLeft + 1) left = 0;
    if (left < -1) left = maxLeft;
    slidesList.scrollTo({ left, behavior: 'smooth' });
  };
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));

  const visibility = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const visible = entry.intersectionRatio >= 0.5;
      entry.target.setAttribute('aria-hidden', !visible);
      entry.target.querySelectorAll('a, button').forEach((c) => {
        if (visible) c.removeAttribute('tabindex');
        else c.setAttribute('tabindex', '-1');
      });
    });
    const overflow = slidesList.scrollWidth > slidesList.clientWidth + 1;
    nav.hidden = !overflow;
  }, { root: slidesList, threshold: [0, 0.5, 1] });
  slides.forEach((s) => visibility.observe(s));
  block.querySelector('.urgent-care-queue-slides-container').append(nav);
}

export default function decorate(block) {
  instance += 1;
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
}
