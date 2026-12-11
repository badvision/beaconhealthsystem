const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function firstLetter(text) {
  const ch = (text || '').trim().charAt(0).toUpperCase();
  return LETTERS.includes(ch) ? ch : '#';
}

/**
 * Returns the filterable items: list items authored inside the block, or,
 * when the block holds only a heading, the list items / cards of the
 * following section(s) on the page.
 */
function findItems(block, ownList) {
  if (ownList) return [...ownList.querySelectorAll(':scope > li')];
  const section = block.closest('.section');
  let next = section ? section.nextElementSibling : null;
  while (next) {
    const items = [...next.querySelectorAll('ul > li')].filter((li) => !li.closest('nav, header, footer, .az-index'));
    if (items.length) return items;
    next = next.nextElementSibling;
  }
  return [];
}

/**
 * A–Z index: "All" + letter buttons that filter an alphabetical list.
 */
export default function decorate(block) {
  const heading = block.querySelector('h1, h2, h3, h4, h5, h6');
  const authoredLists = [...block.querySelectorAll('ul, ol')];
  let ownList = null;
  if (authoredLists.length) {
    // merge every authored list into one sorted list
    const entries = authoredLists.flatMap((l) => [...l.querySelectorAll(':scope > li')]);
    entries.sort((a, b) => a.textContent.trim().localeCompare(b.textContent.trim()));
    ownList = document.createElement('ul');
    ownList.className = 'az-index-list';
    ownList.append(...entries);
  }

  const nav = document.createElement('div');
  nav.className = 'az-index-letters';
  nav.setAttribute('role', 'group');
  nav.setAttribute('aria-label', heading ? heading.textContent.trim() : 'Browse by first letter');

  const makeButton = (label, value) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = label;
    btn.dataset.letter = value;
    btn.setAttribute('aria-pressed', value === '' ? 'true' : 'false');
    return btn;
  };
  nav.append(makeButton('All', ''));
  LETTERS.forEach((l) => nav.append(makeButton(l, l)));

  const status = document.createElement('p');
  status.className = 'az-index-status';
  status.setAttribute('aria-live', 'polite');

  const children = [];
  if (heading) {
    heading.classList.add('az-index-heading');
    children.push(heading);
  }
  children.push(nav, status);
  if (ownList) children.push(ownList);
  block.replaceChildren(...children);

  const markAvailable = () => {
    const items = findItems(block, ownList);
    if (!items.length) return;
    const present = new Set(items.map((li) => firstLetter(li.textContent)));
    nav.querySelectorAll('button[data-letter]').forEach((btn) => {
      if (btn.dataset.letter) btn.disabled = !present.has(btn.dataset.letter);
    });
  };
  if (ownList) markAvailable();

  nav.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-letter]');
    if (!btn || btn.disabled) return;
    const { letter } = btn.dataset;
    nav.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
    const items = findItems(block, ownList);
    let shown = 0;
    items.forEach((li) => {
      const match = !letter || firstLetter(li.textContent) === letter;
      li.hidden = !match;
      // list items of other blocks (cards) may set their own display, which overrides [hidden]
      li.style.display = match ? '' : 'none';
      if (match) shown += 1;
    });
    status.textContent = letter ? `${shown} result${shown === 1 ? '' : 's'} for ${letter}` : '';
  });
}
