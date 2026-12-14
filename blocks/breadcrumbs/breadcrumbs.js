import { getMetadata } from '../../scripts/aem.js';

const SEPARATOR_RE = /\s*(?:>|›|»)\s*/;

function humanize(segment) {
  const text = decodeURIComponent(segment).replace(/\.html?$/, '').replace(/[-_]+/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Current page title without a trailing " | Site name" suffix. */
function currentTitle() {
  const raw = getMetadata('breadcrumb-title')
    || document.querySelector('main h1')?.textContent
    || getMetadata('og:title')
    || document.title;
  return (raw || '').split(/\s+[|–—]\s+/)[0].trim();
}

/** Builds the trail purely from the URL path (no fetching of parent pages). */
function trailFromPath() {
  const segments = window.location.pathname.split('/').filter(Boolean);
  const crumbs = [{ label: 'Home', href: '/' }];
  let href = '';
  segments.forEach((seg, i) => {
    href += `/${seg}`;
    const last = i === segments.length - 1;
    crumbs.push({
      label: last ? currentTitle() || humanize(seg) : humanize(seg),
      // EDS serves pages without a trailing slash
      href: last ? '' : href,
    });
  });
  return crumbs;
}

/** Reads authored crumbs: links in order, plus an optional trailing plain-text current crumb. */
function trailFromContent(block) {
  const links = [...block.querySelectorAll('a[href]')];
  const text = block.textContent.trim();
  if (links.length) {
    const crumbs = links.map((a) => ({ label: a.textContent.trim(), href: a.getAttribute('href') }));
    const lastLinkText = links[links.length - 1].textContent.trim();
    const tail = text.slice(text.lastIndexOf(lastLinkText) + lastLinkText.length)
      .split(SEPARATOR_RE).map((t) => t.trim()).filter(Boolean)
      .pop();
    crumbs.push({ label: tail || currentTitle(), href: '' });
    return crumbs;
  }
  if (text) {
    // plain text "Home > Section > Page": pair labels with path prefixes when counts line up
    const labels = text.split(SEPARATOR_RE).map((t) => t.trim()).filter(Boolean);
    if (labels.length < 2) return null;
    const fromPath = trailFromPath();
    return labels.map((label, i) => {
      const last = i === labels.length - 1;
      const href = last ? '' : (fromPath.length === labels.length && fromPath[i].href) || (i === 0 ? '/' : '');
      return { label, href };
    });
  }
  return null;
}

export default function decorate(block) {
  const crumbs = trailFromContent(block) || trailFromPath();
  // drop a duplicate current crumb when the authored list already ends with this page
  // (paths compared without trailing slash and without the local /content preview prefix:
  // the source links its last crumb as /es/libreria/recetas/ on the page /es/libreria/recetas)
  const norm = (p) => p.replace(/^\/content(?=\/)/, '').replace(/\/+$/, '') || '/';
  const here = norm(window.location.pathname);
  const lastLinked = crumbs.length > 1 ? crumbs[crumbs.length - 2] : null;
  const lastPath = lastLinked && lastLinked.href
    ? norm(new URL(lastLinked.href, window.location.href).pathname) : '';
  if (lastPath === here) {
    crumbs.splice(crumbs.length - 2, 1);
  }

  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Breadcrumb');
  const ol = document.createElement('ol');
  crumbs.filter((c) => c.label).forEach((crumb, i, arr) => {
    const li = document.createElement('li');
    const last = i === arr.length - 1;
    if (crumb.href && !last) {
      const a = document.createElement('a');
      a.href = crumb.href;
      a.textContent = crumb.label;
      li.append(a);
    } else {
      const span = document.createElement('span');
      span.textContent = crumb.label;
      if (last) span.setAttribute('aria-current', 'page');
      li.append(span);
    }
    ol.append(li);
  });
  nav.append(ol);
  block.replaceChildren(nav);
}
