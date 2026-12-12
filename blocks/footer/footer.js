/**
 * Footer block: loads the footer fragment and lays it out.
 * All copy, links and images come from the fragment (footer.plain.html); this code only
 * classifies its sections and adds presentation (social glyphs, sticky mobile bar).
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

/* Simple original monochrome glyphs, keyed by social network host. */
const SOCIAL_GLYPHS = {
  facebook: 'M14 8h3V4h-3c-2.8 0-4.5 1.9-4.5 4.6V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8z',
  instagram: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm0 2a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H7zm5 3.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zm0 2a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM17 6.2a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8z',
  twitter: 'M4 4h4.6l4 5.5L17.3 4H20l-6.1 7.1L20.5 20h-4.6l-4.3-5.9L6.5 20H3.8l6.6-7.6L4 4zm3 1.6 9.6 12.8h1.3L8.3 5.6H7z',
  x: 'M4 4h4.6l4 5.5L17.3 4H20l-6.1 7.1L20.5 20h-4.6l-4.3-5.9L6.5 20H3.8l6.6-7.6L4 4zm3 1.6 9.6 12.8h1.3L8.3 5.6H7z',
  youtube: 'M21.6 7.2c-.2-1-1-1.7-2-1.9C17.9 5 12 5 12 5s-5.9 0-7.6.3c-1 .2-1.8.9-2 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8c.2 1 1 1.7 2 1.9 1.7.3 7.6.3 7.6.3s5.9 0 7.6-.3c1-.2 1.8-.9 2-1.9.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15V9l5.2 3L10 15z',
  linkedin: 'M4.5 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM3 9h3v12H3V9zm6 0h2.9v1.6h.1c.4-.8 1.4-1.9 3.2-1.9 3.4 0 4 2.2 4 5.1V21h-3v-6.3c0-1.5 0-3.3-2-3.3s-2.3 1.6-2.3 3.2V21H9V9z',
};

function socialNetwork(href) {
  try {
    const host = new URL(href, window.location.href).hostname.replace(/^www\./, '');
    return Object.keys(SOCIAL_GLYPHS).find((key) => host === `${key}.com` || host.startsWith(`${key}.`));
  } catch {
    return null;
  }
}

function glyph(path) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const p = document.createElementNS(SVG_NS, 'path');
  p.setAttribute('d', path);
  p.setAttribute('fill', 'currentColor');
  svg.append(p);
  return svg;
}

/** Turn a list of social links into icon links, keeping the label for assistive tech. */
function decorateSocial(list) {
  const links = [...list.querySelectorAll('a')];
  if (!links.length || !links.every((a) => socialNetwork(a.href))) return false;
  list.classList.add('footer-social');
  links.forEach((a) => {
    const label = a.textContent.trim();
    a.setAttribute('aria-label', label);
    a.title = label;
    a.textContent = '';
    a.append(glyph(SOCIAL_GLYPHS[socialNetwork(a.href)]));
  });
  return true;
}

/** Classify a fragment section from its content. */
function sectionKind(section) {
  const heading = section.querySelector('h1, h2, h3, h4, h5, h6');
  const lists = [...section.querySelectorAll('ul, ol')];
  const images = section.querySelectorAll('img');
  const links = section.querySelectorAll('a');
  if (heading && lists.length) return 'column';
  if (lists.length === 1 && lists[0].querySelectorAll('li').length
    && [...lists[0].querySelectorAll('li')].every((li) => li.querySelector('img') && li.querySelector('a'))
    && section.children.length === 1) return 'sticky';
  if (images.length === 1 && links.length === 1 && section.querySelectorAll('p').length <= 1) return 'badge';
  return 'bottom';
}

async function fetchFragment() {
  // metadata-independent: /content first (localhost), then root (DA/EDS prod)
  let resp = await fetch('/content/footer.plain.html');
  if (!resp.ok) resp = await fetch('/footer.plain.html');
  if (!resp.ok) return null;
  const html = await resp.text();
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  // relative image paths in the fragment are relative to the fragment's folder, not the page
  const base = resp.url.replace(/[^/]*$/, '');
  tpl.content.querySelectorAll('img[src], source[srcset]').forEach((el) => {
    const attr = el.tagName === 'IMG' ? 'src' : 'srcset';
    const value = el.getAttribute(attr);
    if (!/^(https?:|\/|data:)/.test(value)) el.setAttribute(attr, new URL(value, base).href);
  });
  return tpl.content;
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const fragment = await fetchFragment();
  block.textContent = '';
  if (!fragment) return;

  const grid = document.createElement('div');
  grid.className = 'footer-grid';
  let sticky = null;

  [...fragment.children].filter((el) => el.tagName === 'DIV').forEach((section) => {
    const kind = sectionKind(section);
    section.classList.add('footer-section', `footer-${kind}`);
    if (kind === 'column') {
      const nav = document.createElement('nav');
      nav.className = section.className;
      const heading = section.querySelector('h1, h2, h3, h4, h5, h6');
      nav.setAttribute('aria-label', heading.textContent.trim());
      nav.append(...section.childNodes);
      grid.append(nav);
      return;
    }
    if (kind === 'sticky') {
      sticky = document.createElement('nav');
      sticky.className = 'footer-sticky';
      sticky.setAttribute('aria-label', 'Quick actions');
      sticky.append(...section.childNodes);
      const items = [...sticky.querySelectorAll('li')];
      items.forEach((li, i) => {
        if (items.length === 3 && i === 1) li.classList.add('footer-sticky-primary');
      });
      return;
    }
    if (kind === 'bottom') {
      // A paragraph holding only a linked image is the brand logo: it gets its own grid cell.
      const logoP = [...section.querySelectorAll(':scope > p')]
        .find((p) => p.querySelector('img') && !p.textContent.trim());
      if (logoP) {
        const logo = document.createElement('div');
        logo.className = 'footer-section footer-logo';
        logo.append(logoP);
        grid.append(logo);
      }
      section.querySelectorAll(':scope > ul').forEach((ul) => decorateSocial(ul));
      section.querySelectorAll(':scope > p').forEach((p, i) => p.classList.add(i === 0 ? 'footer-links-primary' : 'footer-links-legal'));
    }
    grid.append(section);
  });

  block.append(grid);
  if (sticky) {
    block.append(sticky);
    document.body.classList.add('has-footer-sticky');
  }
}
