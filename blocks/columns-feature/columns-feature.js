import { createOptimizedPicture } from '../../scripts/aem.js';

const HEADING = 'h1, h2, h3, h4, h5, h6';

/**
 * Groups a cell's children into chunks, starting a new chunk whenever `isStart` matches.
 * Leading content before the first match becomes its own chunk.
 * @param {Element[]} children Child elements
 * @param {(el: Element) => boolean} isStart Predicate for a chunk start
 * @returns {Element[][]}
 */
function chunk(children, isStart) {
  const groups = [];
  let current = [];
  children.forEach((el) => {
    if (isStart(el) && current.length) {
      groups.push(current);
      current = [];
    }
    current.push(el);
  });
  if (current.length) groups.push(current);
  return groups;
}

/**
 * Builds a feature item (heading + text + buttons). A rule inside the feature
 * turns it into a coloured callout panel.
 * @param {Element[]} els Feature elements
 * @returns {HTMLElement}
 */
function buildFeature(els) {
  const item = document.createElement('div');
  item.className = 'columns-feature-item';
  item.append(...els);
  if (item.querySelector(':scope > hr')) item.classList.add('columns-feature-panel');
  const heading = item.querySelector(HEADING);
  if (heading && heading.querySelector('a[href]')) heading.classList.add('columns-feature-link-heading');
  const pictures = item.querySelectorAll(':scope > picture, :scope > p > picture');
  if (pictures.length) item.classList.add('columns-feature-has-image');
  // several icon + figure pairs under one heading: a key-figures (stats) feature
  if (pictures.length > 1) {
    item.classList.add('columns-feature-stats');
    // number the figure paragraphs for their grid slots; position selectors (nth-of-type) do
    // not survive the DA quick-edit canvas, which wraps each paragraph in its own box
    item.querySelectorAll(':scope > p').forEach((p, i) => p.classList.add(`columns-feature-stat-${i + 1}`));
  }
  return item;
}

/**
 * Builds people items (portrait + name + title) for the alt-3 team layout.
 * @param {Element[]} els Cell elements
 * @returns {HTMLElement[]}
 */
function buildPeople(els) {
  const out = [];
  const people = document.createElement('div');
  people.className = 'columns-feature-people';
  const isPic = (el) => el.matches('picture') || (el.matches('p') && el.querySelector('picture'));
  const leading = [];
  let seenPic = false;
  els.forEach((el) => {
    if (isPic(el)) seenPic = true;
    if (!seenPic) leading.push(el);
  });
  out.push(...leading);
  const rest = els.slice(leading.length);
  chunk(rest, isPic).forEach((group) => {
    const person = document.createElement('div');
    person.className = 'columns-feature-person';
    const [first, ...info] = group;
    const media = document.createElement('div');
    media.className = 'columns-feature-person-image';
    media.append(first);
    const body = document.createElement('div');
    body.className = 'columns-feature-person-body';
    body.append(...info);
    person.append(media, body);
    people.append(person);
  });
  if (people.children.length) out.push(people);
  return out;
}

/**
 * Decorates one authored cell into a stack of features.
 * @param {Element} cell Authored cell
 * @param {boolean} team Whether the team (alt-3) layout applies
 * @returns {HTMLElement|null}
 */
function buildGroup(cell, team) {
  const children = [...cell.children];
  if (!children.length && !cell.textContent.trim()) return null;
  const group = document.createElement('div');
  group.className = 'columns-feature-group';
  if (!children.length) {
    const p = document.createElement('p');
    p.textContent = cell.textContent.trim();
    children.push(p);
  }
  if (children[0].matches('hr')) {
    group.classList.add('columns-feature-box');
    children.shift().remove();
  }
  if (team) {
    group.append(...buildPeople(children));
  } else {
    chunk(children, (el) => el.matches(HEADING)).forEach((els) => group.append(buildFeature(els)));
  }
  return group;
}

export default function decorate(block) {
  const rows = [...block.children];
  const colCount = Math.max(1, ...rows.map((r) => r.children.length));
  const team = block.classList.contains('alt-3');
  block.classList.add(`columns-feature-${colCount}-cols`);

  const columns = Array.from({ length: colCount }, () => {
    const col = document.createElement('div');
    col.className = 'columns-feature-col';
    return col;
  });

  rows.forEach((row) => {
    [...row.children].forEach((cell, i) => {
      const group = buildGroup(cell, team);
      if (group) columns[i].append(group);
    });
  });

  const wrapper = document.createElement('div');
  wrapper.className = 'columns-feature-row';
  columns.filter((c) => c.children.length).forEach((c) => wrapper.append(c));
  block.replaceChildren(wrapper);

  block.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}
