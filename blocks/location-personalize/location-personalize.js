import { readKeyValueRows } from '../../scripts/query-index.js';

export const LOCATION_STORAGE_KEY = 'beacon-location-zip';
export const LOCATION_EVENT = 'beacon:location-change';
const ZIP_RE = /^\d{5}$/;

function readZip(key) {
  try {
    const zip = window.localStorage.getItem(key);
    return zip && ZIP_RE.test(zip) ? zip : '';
  } catch (e) {
    return '';
  }
}

function writeZip(key, zip) {
  try {
    if (zip) window.localStorage.setItem(key, zip);
    else window.localStorage.removeItem(key);
  } catch (e) { /* storage unavailable: keep in-page state only */ }
  window.dispatchEvent(new CustomEvent(LOCATION_EVENT, { detail: { zip } }));
}

let instance = 0;

export default function decorate(block) {
  instance += 1;
  const { config, rest } = readKeyValueRows(block);
  const storageKey = config['storage-key'] || LOCATION_STORAGE_KEY;
  const labels = {
    placeholder: config.placeholder || 'Enter your zip code',
    button: config.button || config['button-label'] || 'Set My Location',
    current: config['current-label'] || 'Your location:',
    change: config['change-label'] || 'Change',
    clear: config['clear-label'] || 'Clear',
    error: config['error-message'] || 'Please enter a valid 5-digit ZIP code.',
    saved: config['saved-message'] || 'Location saved.',
  };

  const intro = document.createElement('div');
  intro.className = 'location-personalize-intro';
  rest.forEach((row) => {
    [...row.children].forEach((cell) => {
      while (cell.firstChild) intro.append(cell.firstChild);
    });
  });

  const inputId = `location-personalize-zip-${instance}`;
  const errorId = `${inputId}-error`;
  const form = document.createElement('form');
  form.className = 'location-personalize-form';
  form.noValidate = true;
  form.innerHTML = `
    <label class="location-personalize-label" for="${inputId}"></label>
    <input id="${inputId}" name="zip" type="text" inputmode="numeric" autocomplete="postal-code"
      maxlength="5" pattern="[0-9]{5}" aria-describedby="${errorId}">
    <button type="submit" class="button"></button>
    <p id="${errorId}" class="location-personalize-message" role="status" aria-live="polite"></p>`;
  const label = form.querySelector('label');
  const input = form.querySelector('input');
  const submit = form.querySelector('button');
  const message = form.querySelector('.location-personalize-message');
  label.textContent = labels.placeholder;
  input.placeholder = labels.placeholder;
  submit.textContent = labels.button;

  const current = document.createElement('div');
  current.className = 'location-personalize-current';
  const currentText = document.createElement('p');
  const changeBtn = document.createElement('button');
  changeBtn.type = 'button';
  changeBtn.className = 'location-personalize-change';
  changeBtn.textContent = labels.change;
  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.className = 'location-personalize-clear';
  clearBtn.textContent = labels.clear;
  current.append(currentText, changeBtn, clearBtn);

  const render = (zip, editing = false) => {
    const hasZip = Boolean(zip);
    current.hidden = !hasZip || editing;
    form.hidden = hasZip && !editing;
    currentText.textContent = hasZip ? `${labels.current} ${zip}` : '';
    if (!form.hidden) input.value = zip || '';
    block.dataset.zip = zip || '';
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const zip = input.value.trim();
    if (!ZIP_RE.test(zip)) {
      input.setAttribute('aria-invalid', 'true');
      message.textContent = labels.error;
      input.focus();
      return;
    }
    input.removeAttribute('aria-invalid');
    message.textContent = labels.saved;
    writeZip(storageKey, zip);
    render(zip);
    changeBtn.focus();
  });
  input.addEventListener('input', () => {
    input.value = input.value.replace(/\D/g, '').slice(0, 5);
  });
  changeBtn.addEventListener('click', () => {
    render(readZip(storageKey), true);
    input.focus();
  });
  clearBtn.addEventListener('click', () => {
    writeZip(storageKey, '');
    message.textContent = '';
    render('');
    input.focus();
  });
  window.addEventListener(LOCATION_EVENT, (e) => {
    if (!form.contains(document.activeElement)) render(e.detail?.zip || '');
  });

  const controls = document.createElement('div');
  controls.className = 'location-personalize-controls';
  controls.append(form, current);

  block.replaceChildren(...(intro.childNodes.length ? [intro] : []), controls);
  render(readZip(storageKey));
}
