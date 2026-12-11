/**
 * Returns the only link of an element whose whole text is that link (optionally in strong/em).
 * @param {Element} el Element to check
 * @returns {HTMLAnchorElement|null}
 */
function soleLink(el) {
  if (!el.matches('p, div, li')) return null;
  const links = el.querySelectorAll('a[href]');
  if (links.length !== 1) return null;
  return el.textContent.trim() === links[0].textContent.trim() ? links[0] : null;
}

export default function decorate(block) {
  // flatten every authored cell, in reading order; authors may use one or many rows
  const content = [];
  [...block.children].forEach((row) => {
    [...row.children].forEach((cell) => {
      if (cell.children.length) content.push(...cell.children);
      else if (cell.textContent.trim()) {
        const p = document.createElement('p');
        p.textContent = cell.textContent.trim();
        content.push(p);
      }
    });
  });

  const body = document.createElement('div');
  body.className = 'cta-callout-body';
  const actions = document.createElement('div');
  actions.className = 'cta-callout-actions';

  content.forEach((el) => {
    const link = soleLink(el);
    if (!link) {
      // list of links (authors sometimes bullet the buttons)
      if (el.matches('ul, ol') && [...el.children].every((li) => soleLink(li))) {
        [...el.querySelectorAll('a[href]')].forEach((a) => actions.append(a));
        return;
      }
      body.append(el);
      return;
    }
    actions.append(link);
  });

  [...actions.children].forEach((a) => {
    a.classList.add('button', 'cta-callout-button');
    if (a.getAttribute('href').startsWith('tel:')) {
      a.classList.add('cta-callout-call');
      if (!a.getAttribute('aria-label')) a.setAttribute('aria-label', a.textContent.trim());
    }
    const wrap = document.createElement('p');
    wrap.className = 'button-container';
    a.replaceWith(wrap);
    wrap.append(a);
  });

  const children = [];
  if (body.children.length) children.push(body);
  if (actions.children.length) children.push(actions);
  block.replaceChildren(...children);
}
