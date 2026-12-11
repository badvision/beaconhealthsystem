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

  block.querySelectorAll(':scope > div > div').forEach((cell) => {
    const links = [...cell.querySelectorAll('a[href]')];
    const textOnly = cell.textContent.trim();
    const linkText = links.map((a) => a.textContent.trim()).join('').replace(/\s/g, '');
    const isLinkCell = links.length && textOnly.replace(/\s/g, '').length <= linkText.length + 40 && !cell.querySelector('h1, h2, h3, h4, h5, h6');
    if (isLinkCell) {
      links.forEach((a) => {
        if (!/^https?:$/.test(new URL(a.href, window.location.href).protocol)) return;
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.href = a.href;
        link.textContent = a.textContent.trim() || a.href;
        li.append(link);
        const desc = a.closest('li, p')?.textContent.replace(a.textContent, '').trim();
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
  block.replaceChildren(...children);
}
