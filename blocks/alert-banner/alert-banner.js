const ROTATE_MS = 5000;

function appendCell(target, cell) {
  if (!cell.textContent.trim() && !cell.querySelector('picture, img')) return;
  const hasBlockChildren = cell.querySelector('p, h1, h2, h3, h4, h5, h6, ul, ol');
  if (hasBlockChildren) {
    target.append(...cell.childNodes);
  } else {
    const p = document.createElement('p');
    p.append(...cell.childNodes);
    target.append(p);
  }
}

/**
 * Several one-line notices in the site strip are shown one at a time and rotated every 5 s
 * (as the source does). Rotation pauses while the strip is hovered or focused; with reduced
 * motion all notices are listed instead.
 * @param {Element} block The block element
 * @param {Element[]} messages The notice elements
 */
function rotate(block, messages) {
  block.classList.add('alert-banner-rotating');
  let current = 0;
  let paused = false;
  messages.forEach((m, i) => m.classList.toggle('active', i === 0));
  const pause = (v) => () => { paused = v; };
  block.addEventListener('mouseenter', pause(true));
  block.addEventListener('mouseleave', pause(false));
  block.addEventListener('focusin', pause(true));
  block.addEventListener('focusout', pause(false));
  setInterval(() => {
    if (paused || document.hidden) return;
    messages[current].classList.remove('active');
    current = (current + 1) % messages.length;
    messages[current].classList.add('active');
  }, ROTATE_MS);
}

/**
 * Alert banner: a site-wide, non-dismissible notice strip.
 * Every authored row/cell is flattened into one content area; links stay links.
 * In the default strip, several rows (one notice each) rotate.
 * @param {Element} block The block element
 */
export default function decorate(block) {
  const content = document.createElement('div');
  content.className = 'alert-banner-content';

  const rows = [...block.children].filter((row) => row.textContent.trim() || row.querySelector('picture, img'));
  const isStrip = !block.classList.contains('orange');
  const messages = [];
  rows.forEach((row) => {
    if (isStrip && rows.length > 1) {
      const message = document.createElement('div');
      message.className = 'alert-banner-message';
      [...row.children].forEach((cell) => appendCell(message, cell));
      content.append(message);
      messages.push(message);
    } else {
      [...row.children].forEach((cell) => appendCell(content, cell));
    }
  });

  // links inside a notice should read as inline text links, not buttons
  content.querySelectorAll('.button').forEach((btn) => {
    btn.classList.remove('button', 'primary', 'secondary');
    const container = btn.closest('.button-container');
    if (container) container.classList.remove('button-container');
  });

  // a single link covering the whole notice makes the strip a single target
  const links = content.querySelectorAll('a[href]');
  if (links.length === 1 && links[0].textContent.trim() === content.textContent.trim()) {
    block.classList.add('alert-banner-single-link');
  }

  // a lone sentence (no headings, one paragraph) reads as a centred one-line callout
  if (content.children.length === 1 && content.firstElementChild.matches('p')) {
    block.classList.add('alert-banner-single-line');
  }

  if (messages.length > 1) rotate(block, messages);

  block.setAttribute('role', 'region');
  block.setAttribute('aria-label', block.getAttribute('aria-label') || 'Site notice');
  block.replaceChildren(content);
}
