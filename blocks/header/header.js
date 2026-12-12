// Header: reads the nav fragment (content/nav.plain.html) and renders it.
// Fragment sections, in order: brand, search, tools, navigation links, location prompt copy.
// All copy, links and images come from the fragment; this file only adds structure and behaviour.
//
// Wire Blocks: the header registers as `header-1` and is the page's location hub.
//   outputs `location` {zip}   the visitor ZIP (Set My Location), restored from localStorage
//                              `beacon-location-zip` on load and emitted once, then on change
//           `searchQuery` {q}  the search form, when this page wires it (else it submits to
//                              the external search as before)
//           `submitted`        {form: 'search', q} | {form: 'location', zip}
//   inputs  `location` {zip}   a ZIP set elsewhere (location-personalize): persisted, shown in
//                              the label and re-emitted to the header's own consumers
//           `prefill`          {q} fills the search box, {zip} the location dialog
import { wiringHandle } from '../../scripts/wiring.js';
import {
  readStoredZip, storeZip, zipOf, ZIP_RE,
} from '../../scripts/location.js';

export const wiringPorts = {
  inputs: ['location', 'prefill'],
  outputs: ['location', 'searchQuery', 'submitted'],
};

const DESKTOP = window.matchMedia('(min-width: 900px)');

/** Page-level header state shared by the search form, the location dialog and labels. */
const ctx = {
  wire: null,
  zip: '',
  zipListeners: [],
};

async function fetchNav() {
  // metadata-independent: /content first (local preview), then the site root (DA/EDS)
  let resp = await fetch('/content/nav.plain.html');
  if (!resp.ok) resp = await fetch('/nav.plain.html');
  if (!resp.ok) return null;
  const html = await resp.text();
  const holder = document.createElement('div');
  holder.innerHTML = html;
  // relative image paths in the fragment are relative to the fragment's folder
  const base = resp.url.replace(/[^/]*$/, '');
  holder.querySelectorAll('img[src]').forEach((img) => {
    const src = img.getAttribute('src');
    if (!/^(https?:|\/|data:)/.test(src)) img.src = new URL(src, base).href;
  });
  return holder;
}

function readZip() {
  return ctx.zip;
}

/**
 * Sets the ZIP: persists it, refreshes the labels and emits `location` when it changed.
 * @param {string} zip 5-digit ZIP or ''
 * @param {boolean} [fromUser] the visitor submitted the location dialog
 */
function writeZip(zip, fromUser = false) {
  const changed = zip !== ctx.zip;
  ctx.zip = zip;
  storeZip(zip);
  ctx.zipListeners.forEach((fn) => fn(zip));
  if (ctx.wire) {
    if (changed || fromUser) ctx.wire.emit('location', { zip });
    if (fromUser) ctx.wire.emit('submitted', { form: 'location', zip });
  }
}

/** Search: the section's link gives the form action, its text the placeholder. */
function buildSearch(section) {
  const link = section?.querySelector('a');
  const form = document.createElement('form');
  form.className = 'nav-search';
  form.setAttribute('role', 'search');
  form.action = link ? link.href : '/';
  const label = document.createElement('label');
  label.className = 'nav-search-label';
  const input = document.createElement('input');
  input.type = 'search';
  input.name = 'query';
  input.id = 'nav-search-input';
  // first paragraph: desktop placeholder (the link text); optional second: mobile placeholder
  const desktopPlaceholder = link ? link.textContent.trim() : '';
  const mobileText = [...(section?.querySelectorAll('p') || [])].find((p) => !p.querySelector('a'));
  const mobilePlaceholder = mobileText ? mobileText.textContent.trim() : desktopPlaceholder;
  const setPlaceholder = () => {
    input.placeholder = DESKTOP.matches ? desktopPlaceholder : mobilePlaceholder;
  };
  setPlaceholder();
  DESKTOP.addEventListener('change', setPlaceholder);
  input.autocomplete = 'off';
  label.htmlFor = input.id;
  label.textContent = 'Search';
  const button = document.createElement('button');
  button.type = 'submit';
  button.className = 'nav-search-submit';
  button.setAttribute('aria-label', 'Submit search');
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="15" cy="9" r="6.25" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10.5 13.5 2 22" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>';
  form.append(label, input, button);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    // a search box/results pair on this page takes the query over the bus
    if (q && ctx.wire && ctx.wire.wiresFrom('searchQuery').length) {
      ctx.wire.emit('searchQuery', { q });
      ctx.wire.emit('submitted', { form: 'search', q });
      return;
    }
    const url = new URL(form.action);
    if (q) url.searchParams.set('query', q);
    window.location.href = url.href;
  });
  return form;
}

/** Location prompt dialog, built from the fragment's prompt section copy. */
function buildLocationDialog(section) {
  const dialog = document.createElement('dialog');
  dialog.className = 'nav-location-dialog';
  dialog.id = 'nav-location-dialog';
  const heading = section?.querySelector('h1, h2, h3, h4');
  const paras = section ? [...section.querySelectorAll('p')] : [];
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'nav-location-close';
  close.setAttribute('aria-label', 'Close');
  close.textContent = '×';
  const body = document.createElement('div');
  body.className = 'nav-location-body';
  if (heading) {
    heading.id = 'nav-location-title';
    dialog.setAttribute('aria-labelledby', heading.id);
    body.append(heading);
  }
  // first paragraph: description; next two: input placeholder and button label
  const [desc, placeholderP, buttonP] = paras;
  if (desc) body.append(desc);
  const form = document.createElement('form');
  form.className = 'nav-location-form';
  form.method = 'dialog';
  const input = document.createElement('input');
  input.type = 'text';
  input.inputMode = 'numeric';
  input.pattern = '\\d{5}';
  input.maxLength = 5;
  input.name = 'zip';
  input.className = 'nav-location-input';
  input.placeholder = placeholderP ? placeholderP.textContent.trim() : '';
  input.setAttribute('aria-label', input.placeholder || 'ZIP code');
  input.value = readZip();
  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'button primary';
  submit.textContent = buttonP ? buttonP.textContent.trim() : 'Save';
  form.append(input, submit);
  body.append(form);
  dialog.append(close, body);
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  form.addEventListener('submit', (e) => {
    const zip = input.value.trim();
    if (zip && !ZIP_RE.test(zip)) {
      e.preventDefault();
      input.setCustomValidity('Enter a 5-digit ZIP code');
      input.reportValidity();
      return;
    }
    input.setCustomValidity('');
    writeZip(zip, true);
  });
  ctx.zipListeners.push((zip) => {
    if (!dialog.open) input.value = zip;
  });
  return dialog;
}

/** Turns a tools list item without a link (e.g. "Set My Location") into a dialog button. */
function toLocationButton(li, dialog) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'nav-location-button';
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-controls', dialog.id);
  const label = document.createElement('span');
  label.className = 'nav-location-label';
  const defaultLabel = li.textContent.trim();
  const img = li.querySelector('img');
  if (img) button.append(img);
  button.append(label);
  const update = () => {
    const zip = readZip();
    label.textContent = zip ? `${defaultLabel}: ${zip}` : defaultLabel;
  };
  update();
  ctx.zipListeners.push(update);
  button.addEventListener('click', () => {
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  });
  li.replaceChildren(button);
  return button;
}

function buildTools(section, dialog) {
  const list = section?.querySelector('ul');
  if (!list) return null;
  list.className = 'nav-tools';
  [...list.children].forEach((li) => {
    const a = li.querySelector('a');
    if (a) {
      const img = a.querySelector('img');
      const text = document.createElement('span');
      text.className = 'nav-tool-label';
      // keep authored line breaks (e.g. "Patient<br>Login")
      [...a.childNodes].filter((n) => n !== img).forEach((n) => text.append(n));
      a.replaceChildren(...(img ? [img] : []), text);
      a.className = 'nav-tool';
    } else {
      li.classList.add('nav-tool-location');
      toLocationButton(li, dialog);
    }
  });
  return list;
}

function setMenuState(nav, toggle, open) {
  nav.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  document.body.classList.toggle('nav-menu-open', open && !DESKTOP.matches);
}

/**
 * Loads and decorates the header
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  ctx.wire = wiringHandle(block, 'header', wiringPorts);
  ctx.zip = readStoredZip();
  const fragment = await fetchNav();
  block.textContent = '';
  if (!fragment) return;
  const sections = [...fragment.children].filter((el) => el.tagName === 'DIV');
  const [brandSection, searchSection, toolsSection, linksSection, locationSection] = sections;

  // skip link to the page content
  const main = document.querySelector('main');
  if (main && !main.id) main.id = 'main';
  const skip = document.createElement('a');
  skip.className = 'skip-link';
  skip.href = `#${main ? main.id : 'main'}`;
  skip.textContent = 'Skip to main content';

  const nav = document.createElement('nav');
  nav.id = 'nav';
  nav.setAttribute('aria-label', 'Main');

  const upper = document.createElement('div');
  upper.className = 'nav-upper';

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'nav-toggle';
  toggle.setAttribute('aria-controls', 'nav-menu');
  toggle.innerHTML = '<span class="nav-toggle-icon" aria-hidden="true"><span class="nav-toggle-bar"></span><span class="nav-toggle-bar"></span><span class="nav-toggle-bar"></span></span><span class="nav-toggle-text">Menu</span>';

  const brand = document.createElement('div');
  brand.className = 'nav-brand';
  if (brandSection) brand.append(...brandSection.childNodes);
  const brandLink = brand.querySelector('a');
  if (brandLink) brandLink.setAttribute('aria-label', brandLink.querySelector('img')?.alt || 'Home');

  const dialog = buildLocationDialog(locationSection);
  const search = buildSearch(searchSection);
  const tools = buildTools(toolsSection, dialog);
  upper.append(toggle, brand, search);
  if (tools) upper.append(tools);

  const menu = document.createElement('div');
  menu.className = 'nav-sections';
  menu.id = 'nav-menu';
  const links = linksSection?.querySelector('ul');
  if (links) {
    links.className = 'nav-links';
    [...links.children].forEach((li) => li.classList.add('nav-link-item'));
    menu.append(links);
  }
  // mobile: the menu ends with its own "Set My Location" button
  const locationItem = tools?.querySelector('.nav-tool-location');
  if (locationItem) {
    const mobileLocation = document.createElement('div');
    mobileLocation.className = 'nav-menu-location';
    mobileLocation.append(...locationItem.cloneNode(true).childNodes);
    const clone = mobileLocation.querySelector('button');
    const openDialog = () => (dialog.showModal ? dialog.showModal() : dialog.setAttribute('open', ''));
    clone.addEventListener('click', openDialog);
    const cloneLabel = clone.querySelector('.nav-location-label');
    const original = locationItem.querySelector('.nav-location-label');
    const syncLabel = () => { cloneLabel.textContent = original.textContent; };
    ctx.zipListeners.push(syncLabel);
    menu.append(mobileLocation);
  }

  nav.append(upper, menu);
  const wrapper = document.createElement('div');
  wrapper.className = 'nav-wrapper';
  wrapper.append(nav);
  block.append(skip, wrapper, dialog);

  setMenuState(nav, toggle, false);
  toggle.addEventListener('click', () => setMenuState(nav, toggle, !nav.classList.contains('is-open')));
  nav.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenuState(nav, toggle, false);
      toggle.focus();
    }
  });
  // crossing the breakpoint closes the mobile menu and resets the toggle
  DESKTOP.addEventListener('change', () => setMenuState(nav, toggle, false));

  if (ctx.wire) {
    // a ZIP set by another block (location-personalize) becomes the page's location
    ctx.wire.on('location', (value) => {
      const zip = zipOf(value);
      if (zip !== ctx.zip) writeZip(zip);
    });
    ctx.wire.on('prefill', (value) => {
      if (!value || typeof value !== 'object') return;
      const q = value.q ?? value.query;
      const searchInput = block.querySelector('.nav-search input');
      if (q !== undefined && searchInput) searchInput.value = `${q}`;
      const zipInput = block.querySelector('.nav-location-input');
      if (value.zip !== undefined && zipInput) zipInput.value = zipOf(value.zip);
    });
    // restored state: emitted once (the bus replays it to wired consumers on start)
    ctx.wire.emit('location', { zip: ctx.zip });
  }
}
