/**
 * Health library index (phase 2 placeholder).
 * Renders only first-party authored content: an intro (heading/text) and the
 * authored links as a simple list. It deliberately does not embed, fetch or
 * script any third-party library content (no iframes, no remote scripts).
 */
export default function decorate(block) {
  const intro = document.createElement('div');
  intro.className = 'library-index-intro';
  const list = document.createElement('ul');
  list.className = 'library-index-links';

  const note = document.createElement('p');
  note.className = 'library-index-note';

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
  if (list.children.length) children.push(list);
  if (note.childNodes.length) children.push(note);
  block.replaceChildren(...children);
}
