/*
 * Location personalize: "Set My Location" panel with a ZIP form.
 *
 * Wire Blocks (registers as `location-personalize-<n>`):
 *   outputs `location` {zip}  the ZIP the visitor saved or cleared (wire it to `header-1`,
 *                             which persists it and forwards it to the page's consumers)
 *           `submitted` {zip} the ZIP form was submitted (or cleared: zip '')
 *   inputs  `location` {zip}  the page ZIP (from `header-1`) shown as "Your location"
 *           `prefill` {zip}   fills the ZIP field
 * The ZIP is also persisted in localStorage `beacon-location-zip` (state), so the panel
 * shows the saved ZIP on load even when nothing is wired.
 */
import { readKeyValueRows } from '../../scripts/query-index.js';
import { wiringHandle } from '../../scripts/wiring.js';
import {
  LOCATION_STORAGE_KEY, ZIP_RE, readStoredZip, storeZip, zipOf,
} from '../../scripts/location.js';

export { LOCATION_STORAGE_KEY };

export const wiringPorts = {
  inputs: ['location', 'prefill'],
  outputs: ['location', 'submitted'],
};

let instance = 0;

export default function decorate(block) {
  instance += 1;
  const wire = wiringHandle(block, 'location-personalize', wiringPorts);
  const bus = window.hlx && window.hlx.blockBus;
  const readZip = (key) => readStoredZip(key);
  const writeZip = (key, zip) => {
    storeZip(zip, key);
    if (bus) {
      wire.emit('location', { zip });
      wire.emit('submitted', { zip });
    }
  };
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
  if (bus) {
    wire.on('location', (value) => {
      if (!form.contains(document.activeElement)) render(zipOf(value));
    });
    wire.on('prefill', (value) => {
      const zip = zipOf(value);
      if (zip) input.value = zip;
    });
  }

  const controls = document.createElement('div');
  controls.className = 'location-personalize-controls';
  controls.append(form, current);

  block.replaceChildren(...(intro.childNodes.length ? [intro] : []), controls);
  render(readZip(storageKey));
}
