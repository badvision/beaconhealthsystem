import { readKeyValueRows } from '../../scripts/query-index.js';

const DEFAULT_ACTION = 'https://cloud.e.beaconhealthsystem.org/newsletter-signup';
const CONFIG_KEYS = ['email-param', 'button-label', 'placeholder', 'label', 'fallback-label', 'target'];
let instance = 0;

/** Picks the signup page link: a newsletter/signup link if present, else the first link. */
function findSignupLink(block) {
  const links = [...block.querySelectorAll('a[href]')];
  return links.find((a) => /newsletter|signup|sign-up|cloud\.e\./i.test(a.href)) || links[0] || null;
}

export default function decorate(block) {
  instance += 1;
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
  const emailParam = opts['email-param'] || 'email';
  const labelText = opts.label || 'Email address';
  const buttonText = opts['button-label'] || 'Sign Up';
  const fallbackText = opts['fallback-label']
    || (linkText && !/^https?:/i.test(linkText) ? linkText : 'Open the newsletter signup page');

  const intro = document.createElement('div');
  intro.className = 'newsletter-signup-intro';
  content.forEach((row) => [...row.children].forEach((cell) => {
    while (cell.firstChild) intro.append(cell.firstChild);
  }));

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
  label.textContent = labelText;
  const input = document.createElement('input');
  input.type = 'email';
  input.id = inputId;
  input.name = emailParam;
  input.required = true;
  input.autocomplete = 'email';
  input.placeholder = opts.placeholder || '';
  field.append(label, input);

  const button = document.createElement('button');
  button.type = 'submit';
  button.className = 'button';
  button.textContent = buttonText;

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
  });

  const fallback = document.createElement('p');
  fallback.className = 'newsletter-signup-fallback';
  const a = document.createElement('a');
  a.href = action;
  a.textContent = fallbackText;
  fallback.append(a);

  block.replaceChildren(...(intro.childNodes.length ? [intro] : []), form, fallback);
}
