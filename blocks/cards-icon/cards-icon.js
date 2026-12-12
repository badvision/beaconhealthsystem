import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * Optimizes same-origin, non-SVG images; keeps authored pictures otherwise.
 * @param {Element} root Element to scan
 */
function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '200' }]));
  });
}

/**
 * True when the cell only holds an icon (picture, img or span.icon) and no text.
 * @param {Element} cell Cell element
 */
function isIconCell(cell) {
  if (!cell) return false;
  const hasMedia = cell.querySelector('picture, img, span.icon');
  return Boolean(hasMedia) && cell.textContent.trim() === '';
}

let sliderCount = 0;

/**
 * Creates a slider control button.
 * @param {string} className Class name
 * @param {string} label Accessible label
 * @param {string} controls Id of the scroll track
 */
function navButton(className, label, controls) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.setAttribute('aria-label', label);
  button.setAttribute('aria-controls', controls);
  return button;
}

/**
 * Adds prev/next buttons and position dots to a scroll-snap card row.
 * The row stays a plain scrollable list when this does not run.
 * @param {Element} block Block element
 * @param {Element} ul Scroll track
 */
function buildSlider(block, ul) {
  const items = [...ul.children];
  if (items.length < 2) return;

  sliderCount += 1;
  ul.id = `cards-icon-track-${sliderCount}`;

  const nav = document.createElement('div');
  nav.className = 'cards-icon-nav';
  const prev = navButton('cards-icon-prev', 'Previous cards', ul.id);
  const next = navButton('cards-icon-next', 'Next cards', ul.id);
  const dots = document.createElement('div');
  dots.className = 'cards-icon-dots';
  nav.append(prev, dots, next);
  block.append(nav);

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const step = () => items[1].offsetLeft - items[0].offsetLeft || ul.clientWidth;
  const maxScroll = () => ul.scrollWidth - ul.clientWidth;
  const current = () => Math.round(ul.scrollLeft / step());
  const go = (index) => {
    ul.scrollTo({ left: index * step(), behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  };

  const update = () => {
    const count = maxScroll() > 1 ? Math.round(maxScroll() / step()) + 1 : 1;
    nav.hidden = count < 2;
    if (dots.children.length !== count) {
      dots.replaceChildren(...Array.from({ length: count }, (_, i) => {
        const dot = navButton('', `Show cards from ${i + 1} of ${count}`, ul.id);
        dot.dataset.index = i;
        return dot;
      }));
    }
    const active = Math.min(current(), count - 1);
    [...dots.children].forEach((dot, i) => {
      if (i === active) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    prev.disabled = ul.scrollLeft <= 1;
    next.disabled = ul.scrollLeft >= maxScroll() - 1;
  };

  let frame;
  const schedule = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      update();
    });
  };

  prev.addEventListener('click', () => go(current() - 1));
  next.addEventListener('click', () => go(current() + 1));
  dots.addEventListener('click', (e) => {
    const dot = e.target.closest('button[data-index]');
    if (dot) go(Number(dot.dataset.index));
  });
  ul.addEventListener('scroll', schedule, { passive: true });
  new ResizeObserver(schedule).observe(ul);
  update();
}

/**
 * Cards with a small icon, a linked heading and optional text/CTA.
 * Row: [icon] | [heading, text, optional link]. Either cell may be missing.
 * @param {Element} block Block element
 */
export default function decorate(block) {
  const ul = document.createElement('ul');

  [...block.children].forEach((row) => {
    const cells = [...row.children].filter((c) => c.innerHTML.trim() !== '');
    if (!cells.length) return;

    const li = document.createElement('li');
    li.className = 'cards-icon-card';

    let iconCell = cells.find(isIconCell);
    if (!iconCell) {
      // icon authored inside the body cell (first child is only an image)
      const first = cells[0].firstElementChild;
      if (first && isIconCell(first)) {
        iconCell = document.createElement('div');
        iconCell.append(first);
      }
    }

    if (iconCell) {
      iconCell.className = 'cards-icon-card-icon';
      li.append(iconCell);
    }

    const body = document.createElement('div');
    body.className = 'cards-icon-card-body';
    cells.filter((c) => c !== iconCell).forEach((c) => body.append(...c.childNodes));
    if (body.childNodes.length) li.append(body);

    // single destination: make the whole card the click target
    const links = [...li.querySelectorAll('a[href]')];
    const hrefs = new Set(links.map((a) => a.href));
    if (hrefs.size === 1) {
      li.classList.add('cards-icon-card-linked');
      const [primary] = links;
      li.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        primary.click();
      });
    }

    // a trailing standalone link becomes the card CTA
    const lastP = body.lastElementChild;
    if (lastP && lastP.tagName === 'P' && lastP.querySelector('a')
      && lastP.textContent.trim() === lastP.querySelector('a').textContent.trim()
      && body.children.length > 1) {
      lastP.classList.add('cards-icon-card-cta');
    }

    ul.append(li);
  });

  optimizeImages(ul);
  block.replaceChildren(ul);

  if (block.classList.contains('boxed')) buildSlider(block, ul);
}
