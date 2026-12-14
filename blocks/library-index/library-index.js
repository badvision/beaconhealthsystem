/**
 * Health library index: the library home and its section hubs.
 *
 * Rows (each optional, in any order):
 * - text/heading cells: the intro;
 * - cells made of links (optionally with a short description): the section links;
 * - `Filter | <label>`: the label of the letter bar ("Browse by First Letter");
 * - `<letter> | <list>`: one A-Z group; each list item is a link (the article) followed by
 *   its teaser text. Choosing a letter shows only that group; choosing it again shows all.
 * It never embeds or scripts third-party content (no iframes, no remote scripts).
 */

let groupCount = 0;

/** A `<letter> | <list>` row: { key, items: [{ href, title, teaser }] } or null. */
function readGroup(row) {
  const cells = [...row.children];
  if (cells.length !== 2) return null;
  const key = cells[0].textContent.trim();
  if (!key || key.length > 2) return null;
  const items = [];
  cells[1].querySelectorAll('li').forEach((li) => {
    const a = li.querySelector('a[href]');
    if (!a) return;
    const title = a.textContent.trim();
    const teaser = li.textContent.replace(a.textContent, '').trim().replace(/^[–—:-]\s*/, '');
    if (title) items.push({ href: a.href, title, teaser });
  });
  return items.length ? { key: key.toUpperCase(), items } : null;
}

function buildGroups(groups, label) {
  groupCount += 1;
  const id = `library-index-${groupCount}`;
  const filter = document.createElement('div');
  filter.className = 'library-index-filter';
  const heading = document.createElement('h2');
  heading.className = 'library-index-filter-label';
  heading.id = `${id}-label`;
  heading.textContent = label;
  const letters = document.createElement('ul');
  letters.className = 'library-index-letters';
  letters.setAttribute('aria-labelledby', heading.id);
  filter.append(heading, letters);

  const list = document.createElement('div');
  list.className = 'library-index-groups';
  const sections = [];
  const buttons = [];

  const show = (key) => {
    sections.forEach((s) => { s.hidden = Boolean(key) && s.dataset.key !== key; });
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.key === key)));
  };

  groups.forEach(({ key, items }) => {
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'library-index-letter-button';
    button.dataset.key = key;
    button.textContent = key;
    button.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-controls', `${id}-${key}`);
    button.addEventListener('click', () => {
      show(button.getAttribute('aria-pressed') === 'true' ? '' : key);
    });
    li.append(button);
    letters.append(li);
    buttons.push(button);

    const section = document.createElement('section');
    section.className = 'library-index-group';
    section.id = `${id}-${key}`;
    section.dataset.key = key;
    const h = document.createElement('h2');
    h.className = 'library-index-group-letter';
    h.textContent = key;
    const cards = document.createElement('ul');
    cards.className = 'library-index-cards';
    items.forEach(({ href, title, teaser }) => {
      const card = document.createElement('li');
      card.className = 'library-index-card';
      const a = document.createElement('a');
      a.href = href;
      a.className = 'library-index-card-title';
      a.textContent = title;
      card.append(a);
      if (teaser) {
        const p = document.createElement('p');
        p.textContent = teaser;
        card.append(p);
      }
      cards.append(card);
    });
    section.append(h, cards);
    list.append(section);
    sections.push(section);
  });
  return [filter, list];
}

export default function decorate(block) {
  const intro = document.createElement('div');
  intro.className = 'library-index-intro';
  const list = document.createElement('ul');
  list.className = 'library-index-links';

  const note = document.createElement('p');
  note.className = 'library-index-note';

  const groups = [];
  let filterLabel = document.documentElement.lang === 'es' || window.location.pathname.startsWith('/es/')
    ? 'Navegar por primera letra' : 'Browse by First Letter';

  [...block.children].forEach((row) => {
    const cells = [...row.children];
    if (cells.length === 2 && cells[0].textContent.trim().toLowerCase() === 'filter') {
      filterLabel = cells[1].textContent.trim() || filterLabel;
      row.remove();
      return;
    }
    const group = readGroup(row);
    if (group) {
      groups.push(group);
      row.remove();
    }
  });

  block.querySelectorAll(':scope > div > div').forEach((cell) => {
    const links = [...cell.querySelectorAll('a[href]')];
    const textOnly = cell.textContent.trim();
    const linkText = links.map((a) => a.textContent.trim()).join('').replace(/\s/g, '');
    const hasHeading = !!cell.querySelector('h1, h2, h3, h4, h5, h6');
    // a section card: one link-only paragraph followed by its short description
    const first = cell.firstElementChild;
    const card = links.length === 1 && !hasHeading && first && first.contains(links[0])
      && first.textContent.trim() === links[0].textContent.trim();
    const isLinkCell = links.length && !hasHeading
      && (card || textOnly.replace(/\s/g, '').length <= linkText.length + 40);
    if (isLinkCell) {
      links.forEach((a) => {
        const url = new URL(a.href, window.location.href);
        if (!/^https?:$/.test(url.protocol)) return;
        // the licensed-content terms link is a footnote, not a library section
        if (/terms-of-use/.test(url.pathname)) {
          const link = document.createElement('a');
          link.href = a.href;
          link.textContent = a.textContent.trim() || a.href;
          note.append(link);
          return;
        }
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.href = a.href;
        link.textContent = a.textContent.trim() || a.href;
        li.append(link);
        const desc = card
          ? textOnly.replace(a.textContent.trim(), '').trim()
          : a.closest('li, p')?.textContent.replace(a.textContent, '').trim();
        if (desc) {
          const p = document.createElement('p');
          p.textContent = desc.replace(/^[–—:-]\s*/, '');
          li.append(p);
        }
        list.append(li);
      });
    } else if (textOnly) {
      // keep first-party text/headings only; drop embeds and scripts
      cell.querySelectorAll('iframe, script, object, embed, video').forEach((el) => el.remove());
      intro.append(...cell.childNodes);
    }
  });

  const children = [];
  if (intro.childNodes.length) children.push(intro);
  if (groups.length) children.push(...buildGroups(groups, filterLabel));
  if (list.children.length) children.push(list);
  if (note.childNodes.length) children.push(note);
  block.replaceChildren(...children);
}
