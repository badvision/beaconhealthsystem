import { createOptimizedPicture } from '../../scripts/aem.js';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '240' }]));
  });
}

const RATING_RE = /^\s*(?:★+\s*)?(\d(?:\.\d)?)\s*(?:\/\s*5)?\s*\(([\d,]+)\)\s*$/;
const STATUS_RE = /accepting new patients|video visit/i;

/** True when a cell holds only a picture. */
function isImageCell(cell) {
  return Boolean(cell.querySelector('picture, img')) && cell.textContent.trim() === '';
}

/** True when a cell holds a single link and nothing else (the card CTA). */
function isCtaCell(cell) {
  const links = cell.querySelectorAll('a[href]');
  return links.length === 1 && cell.textContent.trim() === links[0].textContent.trim()
    && !cell.querySelector('picture');
}

/**
 * Turns a "4.9 (7202)" paragraph into an accessible star meter.
 * @param {Element} p Paragraph
 */
function decorateRating(p) {
  const match = p.textContent.match(RATING_RE);
  if (!match) return;
  const value = Math.min(5, Math.max(0, parseFloat(match[1])));
  const count = match[2];
  p.className = 'cards-provider-rating';
  p.setAttribute('aria-label', `Rated ${value} out of 5 from ${count} reviews`);
  p.setAttribute('role', 'img');
  const stars = document.createElement('span');
  stars.className = 'cards-provider-stars';
  stars.style.setProperty('--rating', value / 5);
  stars.setAttribute('aria-hidden', 'true');
  const score = document.createElement('span');
  score.className = 'cards-provider-score';
  score.setAttribute('aria-hidden', 'true');
  score.textContent = `${value}`;
  const reviews = document.createElement('span');
  reviews.className = 'cards-provider-reviews';
  reviews.setAttribute('aria-hidden', 'true');
  reviews.textContent = `(${count})`;
  p.replaceChildren(stars, score, reviews);
}

/**
 * Classifies body paragraphs: name, specialty, practice, rating, status badges, address, links.
 * @param {Element} body Body element
 */
function decorateBody(body) {
  const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading) heading.classList.add('cards-provider-name');

  [...body.children].forEach((el) => {
    if (el === heading) return;
    const text = el.textContent.trim();
    if (el.tagName === 'P' && RATING_RE.test(text)) {
      decorateRating(el);
    } else if (el.tagName === 'P' && STATUS_RE.test(text) && text.length < 60) {
      el.classList.add('cards-provider-status');
      if (/not accepting/i.test(text)) el.classList.add('cards-provider-status-off');
      if (/video/i.test(text)) el.classList.add('cards-provider-status-video');
    } else if (el.tagName === 'P' && el.querySelector('strong, b') && el.textContent.trim() === el.querySelector('strong, b').textContent.trim()) {
      el.classList.add('cards-provider-practice');
    } else if (el.tagName === 'P' && el.querySelectorAll('a[href]').length > 1) {
      el.classList.add('cards-provider-links');
    } else if (el.tagName === 'UL' || el.tagName === 'OL') {
      el.classList.add('cards-provider-list');
    }
  });

  // first plain paragraph right after the name is the specialty line
  const next = heading && heading.nextElementSibling;
  if (next && next.tagName === 'P' && !next.className) next.classList.add('cards-provider-specialty');

  // address = paragraph(s) that contain a line break or a ZIP code, not yet classified
  body.querySelectorAll(':scope > p:not([class])').forEach((p) => {
    if (/\b\d{5}(?:-\d{4})?\b/.test(p.textContent)) p.classList.add('cards-provider-address');
  });
}

/**
 * Provider (doctor) cards: photo, name, specialty, practice, rating, status, address, CTA.
 * Row: [photo] | [details] | [optional CTA link]. The CTA may also be the last
 * paragraph of the details cell when it is a strong/em button link.
 * @param {Element} block Block element
 */
export default function decorate(block) {
  const ul = document.createElement('ul');

  [...block.children].forEach((row) => {
    const cells = [...row.children].filter((c) => c.innerHTML.trim() !== '');
    if (!cells.length) return;
    const li = document.createElement('li');
    li.className = 'cards-provider-card';

    const main = document.createElement('div');
    main.className = 'cards-provider-card-main';
    const body = document.createElement('div');
    body.className = 'cards-provider-card-body';
    let cta = null;

    cells.forEach((cell, idx) => {
      if (isImageCell(cell) && !main.querySelector('.cards-provider-card-image')) {
        cell.className = 'cards-provider-card-image';
        main.prepend(cell);
      } else if (idx > 0 && idx === cells.length - 1 && isCtaCell(cell) && body.childNodes.length) {
        cta = cell;
      } else {
        body.append(...cell.childNodes);
      }
    });

    // CTA authored as a trailing button paragraph inside the details cell
    if (!cta) {
      const last = body.lastElementChild;
      if (last && last.matches('p.button-wrapper, p') && last.querySelector('strong > a, em > a, a.button')
        && last.textContent.trim() === last.querySelector('a').textContent.trim()) {
        cta = document.createElement('div');
        cta.append(last);
      }
    }

    decorateBody(body);
    main.append(body);
    li.append(main);

    if (cta) {
      cta.className = 'cards-provider-card-cta';
      li.append(cta);
    }
    ul.append(li);
  });

  optimizeImages(ul);
  block.replaceChildren(ul);
}
