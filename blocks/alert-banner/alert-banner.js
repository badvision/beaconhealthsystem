/**
 * Alert banner: a site-wide, non-dismissible notice strip.
 * Every authored row/cell is flattened into one content area; links stay links.
 * @param {Element} block The block element
 */
export default function decorate(block) {
  const content = document.createElement('div');
  content.className = 'alert-banner-content';

  [...block.children].forEach((row) => {
    [...row.children].forEach((cell) => {
      if (!cell.textContent.trim() && !cell.querySelector('picture, img')) return;
      const hasBlockChildren = cell.querySelector('p, h1, h2, h3, h4, h5, h6, ul, ol');
      if (hasBlockChildren) {
        content.append(...cell.childNodes);
      } else {
        const p = document.createElement('p');
        p.append(...cell.childNodes);
        content.append(p);
      }
    });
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

  block.setAttribute('role', 'region');
  block.setAttribute('aria-label', block.getAttribute('aria-label') || 'Site notice');
  block.replaceChildren(content);
}
