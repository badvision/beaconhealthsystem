/*
 * Newsletter signup: the Beacon newsletter form, rendered by the forms plugin's `form`
 * block (blocks/form, AEM Forms doc-based definition) from the sheet
 * `/forms/newsletter-signup.json` (fields migrated from the Salesforce Marketing Cloud page
 * https://cloud.e.beaconhealthsystem.org/newsletter-signup: First Name, Last Name, Email,
 * Zip Code). The SFMC page is a Salesforce Web-to-Lead form protected by reCAPTCHA, which
 * cannot be submitted from this site, so a valid submit hands off to that page (GET, as
 * before) and the visible fallback link to it stays. Without the definition (not yet
 * published) the block renders its original email-only form.
 *
 * Wire Blocks (registers as `newsletter-signup-<n>`):
 *   input  `prefill` {first_name, last_name, email, zip}  fills matching fields
 *          (wire `header-1.location` here: the visitor ZIP fills Zip Code)
 *   output `submitted` {status: 'handoff', action, data}  a valid submit, before the
 *          hand-off to the SFMC page
 */
import { decorateBlock, loadBlock } from '../../scripts/aem.js';
import { readKeyValueRows } from '../../scripts/query-index.js';
import { wiringHandle } from '../../scripts/wiring.js';
import { isLocalHost } from '../../scripts/block-bus.js';

export const wiringPorts = { inputs: ['prefill'], outputs: ['submitted'] };

const DEFAULT_ACTION = 'https://cloud.e.beaconhealthsystem.org/newsletter-signup';
const DEFAULT_FORM = '/forms/newsletter-signup.json';
const CONFIG_KEYS = ['email-param', 'button-label', 'placeholder', 'label', 'fallback-label', 'target', 'form'];
let instance = 0;

/** Picks the signup page link: a newsletter/signup link if present, else the first link. */
function findSignupLink(block) {
  const links = [...block.querySelectorAll('a[href]')]
    .filter((a) => !/\.json(\?|$)/.test(a.getAttribute('href')));
  return links.find((a) => /newsletter|signup|sign-up|cloud\.e\./i.test(a.href)) || links[0] || null;
}

/**
 * Hand-off URL: the signup page with the entered values as query params (pure).
 * @param {string} action signup page URL
 * @param {object} data field values
 */
export function handoffUrl(action, data = {}) {
  const url = new URL(action);
  Object.entries(data).forEach(([k, v]) => {
    if (v !== undefined && v !== null && `${v}`.trim() !== '') url.searchParams.set(k, `${v}`.trim());
  });
  return url.href;
}

/** Form definition URLs to try (local content copy first on the dev server). */
export function formUrls(path, hostname) {
  const p = path || DEFAULT_FORM;
  if (/^https?:/i.test(p)) return [p];
  return isLocalHost(hostname) && !p.startsWith('/content/') ? [`/content${p}`, p] : [p];
}

async function findDefinition(path) {
  const urls = formUrls(path, window.location.hostname);
  for (let i = 0; i < urls.length; i += 1) {
    try {
      // eslint-disable-next-line no-await-in-loop
      const resp = await fetch(urls[i]);
      if (resp.ok) {
        // eslint-disable-next-line no-await-in-loop
        const json = await resp.json();
        if (json && json[':type'] === 'sheet' && Array.isArray(json.data) && json.data.length) {
          return new URL(urls[i], window.location.href).href;
        }
      }
    } catch (e) {
      // try the next one
    }
  }
  return null;
}

/** Sets named fields of a form from a prefill object; returns the names applied. */
function applyPrefill(form, value) {
  if (!form || !value || typeof value !== 'object') return [];
  return Object.entries(value).filter(([name, v]) => {
    const field = form.elements.namedItem(name);
    if (!field || v === undefined || v === null || field.type === 'hidden') return false;
    field.value = `${v}`;
    return true;
  }).map(([name]) => name);
}

function fieldValues(form) {
  const data = {};
  [...form.elements].forEach((fe) => {
    if (fe.name && !fe.matches('button, fieldset') && fe.type !== 'submit' && !fe.disabled) {
      data[fe.name] = fe.value;
    }
  });
  return data;
}

/** The original email-only GET form (used until the definition is published). */
function buildNativeForm(action, opts, onSubmit) {
  const inputId = `newsletter-signup-email-${instance}`;
  const form = document.createElement('form');
  form.className = 'newsletter-signup-form';
  form.method = 'get';
  form.action = action;
  if (opts.target === 'new' || opts.target === '_blank') {
    form.target = '_blank';
    form.rel = 'noopener';
  }
  const field = document.createElement('div');
  field.className = 'newsletter-signup-field';
  const label = document.createElement('label');
  label.htmlFor = inputId;
  label.textContent = opts.label || 'Email address';
  const input = document.createElement('input');
  input.type = 'email';
  input.id = inputId;
  input.name = opts['email-param'] || 'email';
  input.required = true;
  input.autocomplete = 'email';
  input.placeholder = opts.placeholder || '';
  field.append(label, input);
  const button = document.createElement('button');
  button.type = 'submit';
  button.className = 'button';
  button.textContent = opts['button-label'] || 'Sign Up';
  const error = document.createElement('p');
  error.className = 'newsletter-signup-error';
  error.setAttribute('role', 'status');
  error.setAttribute('aria-live', 'polite');
  form.append(field, button, error);
  form.addEventListener('submit', (e) => {
    if (!input.checkValidity()) {
      e.preventDefault();
      input.setAttribute('aria-invalid', 'true');
      error.textContent = input.validationMessage || 'Please enter a valid email address.';
      input.focus();
      return;
    }
    input.removeAttribute('aria-invalid');
    error.textContent = '';
    onSubmit({ [input.name]: input.value });
  });
  return form;
}

export default async function decorate(block) {
  instance += 1;
  const wire = wiringHandle(block, 'newsletter-signup', wiringPorts);
  const bus = window.hlx && window.hlx.blockBus;
  const signupLink = findSignupLink(block);
  const action = signupLink ? signupLink.href : DEFAULT_ACTION;
  const linkText = signupLink ? signupLink.textContent.trim() : '';
  if (signupLink) {
    const holder = signupLink.closest('p, li') || signupLink;
    const row = holder.closest('.newsletter-signup > div');
    holder.remove();
    if (row && !row.textContent.trim() && !row.querySelector('picture')) row.remove();
  }

  const { config, rest } = readKeyValueRows(block);
  // only treat known keys as config; other two-cell rows are content
  const known = Object.keys(config).some((k) => CONFIG_KEYS.includes(k));
  const content = known ? rest : [...block.children];
  const opts = known ? config : {};
  const fallbackText = opts['fallback-label']
    || (linkText && !/^https?:/i.test(linkText) ? linkText : 'Open the newsletter signup page');

  const intro = document.createElement('div');
  intro.className = 'newsletter-signup-intro';
  content.forEach((row) => [...row.children].forEach((cell) => {
    while (cell.firstChild) intro.append(cell.firstChild);
  }));

  const fallback = document.createElement('p');
  fallback.className = 'newsletter-signup-fallback';
  const a = document.createElement('a');
  a.href = action;
  a.textContent = fallbackText;
  fallback.append(a);

  const holder = document.createElement('div');
  holder.className = 'newsletter-signup-holder';
  block.replaceChildren(...(intro.childNodes.length ? [intro] : []), holder, fallback);

  const submitted = (data) => {
    if (bus) wire.emit('submitted', { status: 'handoff', action, data });
  };
  let pendingPrefill = null;
  let form = null;
  if (bus) {
    wire.on('prefill', (value) => {
      pendingPrefill = { ...(pendingPrefill || {}), ...(value || {}) };
      applyPrefill(form, pendingPrefill);
    });
  }

  const definition = await findDefinition(opts.form);
  if (definition) {
    // the forms plugin's form block renders the fields from the sheet definition
    const formBlock = document.createElement('div');
    formBlock.className = 'form';
    const r = document.createElement('div');
    const c = document.createElement('div');
    const link = document.createElement('a');
    link.href = definition;
    link.textContent = definition;
    c.append(link);
    r.append(c);
    formBlock.append(r);
    holder.append(formBlock);
    try {
      decorateBlock(formBlock);
      await loadBlock(formBlock);
      form = formBlock.querySelector('form');
    } catch (e) {
      form = null;
    }
    if (form) {
      // runs before the form block's own submit handler (target phase), which would post
      // to the AEM Forms submission service: the newsletter list lives in Salesforce
      holder.addEventListener('submit', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }
        const data = fieldValues(form);
        submitted(data);
        const url = handoffUrl(action, data);
        if (opts.target === 'new' || opts.target === '_blank') window.open(url, '_blank', 'noopener');
        else window.location.href = url;
      }, true);
      applyPrefill(form, pendingPrefill);
      block.classList.add('newsletter-signup-plugin-form');
      return;
    }
    holder.replaceChildren();
  }
  form = buildNativeForm(action, opts, submitted);
  holder.append(form);
  applyPrefill(form, pendingPrefill);
}
