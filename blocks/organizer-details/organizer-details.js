import { createOptimizedPicture } from '../../scripts/aem.js';

function linkType(a) {
  const href = a.getAttribute('href') || '';
  if (href.startsWith('mailto:')) return 'email';
  if (href.startsWith('tel:')) return 'phone';
  return 'website';
}

/**
 * Organizer details: organizer name plus contact items (phone, email, website).
 * Rows may be "label | value" or single cells; all content is kept.
 * @param {Element} block The block element
 */
export default function decorate(block) {
  const header = document.createElement('div');
  header.className = 'organizer-details-header';
  const list = document.createElement('ul');
  list.className = 'organizer-details-contacts';

  const addItem = (nodes, type, label) => {
    const li = document.createElement('li');
    li.className = `organizer-details-${type}`;
    if (label) {
      const span = document.createElement('span');
      span.className = 'organizer-details-label';
      span.textContent = label;
      li.append(span);
    }
    const value = document.createElement('span');
    value.className = 'organizer-details-value';
    value.append(...nodes);
    li.append(value);
    list.append(li);
  };

  [...block.children].forEach((row) => {
    const cells = [...row.children].filter((c) => c.textContent.trim() || c.querySelector('picture, img'));
    if (!cells.length) return;

    let label = '';
    let valueCells = cells;
    if (cells.length >= 2 && !cells[0].querySelector('a, picture, img')) {
      label = cells[0].textContent.trim();
      valueCells = cells.slice(1);
    }

    valueCells.forEach((cell) => {
      const links = [...cell.querySelectorAll('a[href]')];
      const linkText = links.map((l) => l.textContent).join('').replace(/\s/g, '');
      const onlyLinks = links.length && linkText.length >= cell.textContent.replace(/\s/g, '').length;
      if (onlyLinks) {
        links.forEach((a) => {
          a.classList.remove('button', 'primary', 'secondary');
          addItem([a], linkType(a), label);
        });
      } else if (cell.querySelector('h1, h2, h3, h4, h5, h6, picture, img') || (!label && !header.childNodes.length)) {
        header.append(...cell.childNodes);
      } else {
        const tel = /^\+?[\d\s().-]{7,}$/.test(cell.textContent.trim());
        addItem([...cell.childNodes], tel ? 'phone' : 'text', label);
      }
    });
  });

  // plain-text organizer name becomes a heading for structure
  if (header.childNodes.length && !header.querySelector('h1, h2, h3, h4, h5, h6')) {
    const text = header.textContent.trim();
    if (text && !header.querySelector('picture, img')) {
      const h = document.createElement('h2');
      h.textContent = text;
      header.replaceChildren(h);
    }
  }

  header.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '400' }]));
  });

  const children = [];
  if (header.childNodes.length) children.push(header);
  if (list.children.length) children.push(list);
  block.replaceChildren(...children);
}
