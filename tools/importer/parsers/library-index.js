/* eslint-disable */
/* global WebImporter */

/**
 * library-index parser (Health Library landing).
 * Minimal per blocks/library-index README: first-party intro (heading + intro paragraphs) and
 * the category link list (div.library-block: heading link + short Beacon description).
 * Licensed Mayo Clinic content (featured articles, excerpts, search widgets, iframes) is
 * deliberately not copied.
 */

function clean(t) {
  return (t || '').replace(/\s+/g, ' ').trim();
}

// Health library section hubs (/library/<section>/, /es/libreria/<seccion>/). Labels are the
// hubs' own h1s; the terms-of-use page is the migrated /library/terms-of-use/ (no Spanish copy).
const HUBS = {
  en: {
    sections: [
      ['/library/symptoms/', 'Symptoms'],
      ['/library/diseases-and-conditions/', 'Diseases & Conditions'],
      ['/library/tests-and-procedures/', 'Tests & Procedures'],
      ['/library/first-aid/', 'First Aid'],
      ['/library/faqs/', 'Frequently Asked Questions'],
      ['/library/recipes/', 'Recipes'],
      ['/library/articles/', 'Articles'],
    ],
    terms: ['/library/terms-of-use/', 'Terms of use for licensed content'],
  },
  es: {
    sections: [
      ['/es/libreria/sintomas/', 'Síntomas'],
      ['/es/libreria/enfermedades-y-condiciones/', 'Enfermedades y Condiciones'],
      ['/es/libreria/pruebas-y-procedimientos/', 'Pruebas y Procedimientos'],
      ['/es/libreria/primeros-auxilios/', 'Primeros Auxilios'],
      ['/es/libreria/preguntas-frecuentes/', 'Preguntas Frecuentes'],
      ['/es/libreria/recetas/', 'Recetas'],
      ['/es/libreria/articulos/', 'Articulos'],
    ],
    terms: ['/library/terms-of-use/', 'Condiciones para el uso de contenido bajo licencia'],
  },
};

function linkP(document, href, text) {
  const p = document.createElement('p');
  const a = document.createElement('a');
  a.href = href;
  a.textContent = text;
  p.append(a);
  return p;
}

/**
 * Section hub (A-Z index of Mayo Clinic items: div.beacon-index-filter-row letters +
 * div.beacon-index groups of .library-card title/teaser). User decision 2026-12-14: restore the
 * A-Z lists (titles, teasers, links to the articles, which stay on the source until the library
 * is migrated). Block rows: the hub's h1; `Filter | <label>` (the 'Browse by First Letter' text);
 * one `<letter> | <ul> of <a>title</a> teaser` row per letter group; links to the other library
 * sections; the terms-of-use link.
 */
function groupRows(main, document) {
  const rows = [];
  main.querySelectorAll('.beacon-index-group').forEach((g) => {
    const key = clean(g.getAttribute('data-key') || '').toUpperCase();
    if (!key) return;
    const ul = document.createElement('ul');
    g.querySelectorAll('.library-card').forEach((card) => {
      const a = card.querySelector('a.card-title[href], a[href]');
      if (!a || !clean(a.textContent)) return;
      const li = document.createElement('li');
      const link = document.createElement('a');
      link.href = a.getAttribute('href');
      link.textContent = clean(a.textContent);
      li.append(link);
      const teaser = card.querySelector('p');
      if (teaser && clean(teaser.textContent)) li.append(` ${clean(teaser.textContent)}`);
      ul.append(li);
    });
    if (ul.children.length) rows.push([key, ul]);
  });
  return rows;
}

function parseHub(main, { document, url }) {
  let path = '';
  try { path = new URL(url).pathname; } catch (e) { /* keep */ }
  const lang = /^\/es\//.test(path) ? 'es' : 'en';
  const hub = HUBS[lang];
  const cells = [];
  const h1 = main.querySelector('h1');
  if (h1 && clean(h1.textContent)) {
    const h = document.createElement('h1');
    h.textContent = clean(h1.textContent);
    cells.push([h]);
  }
  const label = main.querySelector('.beacon-index-filter h4, .beacon-index-filter h3');
  const groups = groupRows(main, document);
  if (groups.length) {
    cells.push(['Filter', clean(label && label.textContent) || (lang === 'es' ? 'Navegar por primera letra' : 'Browse by First Letter')]);
    cells.push(...groups);
  }
  const here = path.replace(/\/?$/, '/');
  const nav = hub.sections.filter(([href]) => href !== here).map(([href, text]) => linkP(document, href, text));
  if (nav.length) cells.push([nav]);
  cells.push([linkP(document, hub.terms[0], hub.terms[1])]);
  main.replaceWith(WebImporter.Blocks.createBlock(document, { name: 'library-index', cells }));
}

// Mayo dynamic search widget content types -> English library hubs
const TYPE_HUBS = [
  [/test|procedure/i, '/library/tests-and-procedures/', 'Tests & Procedures'],
  [/disease|condition/i, '/library/diseases-and-conditions/', 'Diseases & Conditions'],
  [/symptom/i, '/library/symptoms/', 'Symptoms'],
  [/answer|faq/i, '/library/faqs/', 'Frequently Asked Questions'],
  [/recipe/i, '/library/recipes/', 'Recipes'],
  [/first.?aid/i, '/library/first-aid/', 'First Aid'],
  [/article/i, '/library/articles/', 'Articles'],
];

/**
 * Mayo dynamic search cards embedded in a Beacon page (div.mayo-dynamic-cards, data-content-type
 * e.g. 'TestProcedure, Disease'): the Mayo items (titles + abstracts) are licensed and not copied
 * (beacon-cleanup removed them). Minimal block: the widget heading ('Health Library: heart') and
 * links to the library hubs of its content types (else the Health Library home).
 */
function parseWidget(widget, { document }) {
  const cells = [];
  const h = widget.querySelector('h1, h2, h3, h4, h5, h6');
  if (h && clean(h.textContent)) {
    const head = document.createElement(h.tagName.toLowerCase());
    head.textContent = clean(h.textContent);
    cells.push([head]);
  }
  const types = (widget.getAttribute('data-content-type') || '').split(',').map((t) => t.trim()).filter(Boolean);
  const links = [];
  types.forEach((t) => {
    const hub = TYPE_HUBS.find(([re]) => re.test(t));
    if (hub && !links.some(([href]) => href === hub[1])) links.push([hub[1], hub[2]]);
  });
  if (!links.length) links.push(['/library/', 'Health Library']);
  cells.push([links.map(([href, text]) => linkP(document, href, text))]);
  widget.replaceWith(WebImporter.Blocks.createBlock(document, { name: 'library-index', cells }));
}

export default function parse(element, { document, url, params }) {
  const widget = element.matches('.mayo-dynamic-cards') ? element : element.querySelector('.mayo-dynamic-cards');
  if (widget) {
    parseWidget(widget, { document });
    return;
  }
  // section hub: the catalog claims the letter list inside .library-main, or .library-main itself
  const hubMain = element.closest('.library-main') || element.querySelector('.library-main');
  if (hubMain && hubMain.querySelector('.beacon-index-filter-row, .beacon-index')) {
    parseHub(hubMain, { document, url: (params && params.originalURL) || url });
    return;
  }
  const cells = [];

  // intro: heading + paragraphs that precede the category grid, outside Mayo widgets
  const intro = [];
  const main = element.querySelector('.library-main, .vc_col-sm-8') || element;
  main.querySelectorAll('h1, p').forEach((n) => {
    // (the wrapper itself carries .mayo-inner-page, so only test inner Mayo widgets)
    const widget = n.closest('.library-block-container, .library-result-list, .library-home-featured, [class*="mayo-"]');
    if (widget && widget !== element && element.contains(widget)) return;
    if (n.closest('.vc_col-sm-4')) return; // "Featured" Mayo sidebar
    if (!clean(n.textContent)) return;
    intro.push(n);
  });
  if (intro.length) cells.push([intro]);

  // category links
  element.querySelectorAll('.library-block').forEach((b) => {
    const a = b.querySelector('h1 a[href], h2 a[href], h3 a[href], h4 a[href]') || b.querySelector('a[href]');
    if (!a) return;
    const title = clean(a.textContent) || clean((b.querySelector('h1, h2, h3, h4') || {}).textContent);
    if (!title) return;
    const p = document.createElement('p');
    const link = document.createElement('a');
    link.href = a.getAttribute('href');
    link.textContent = title;
    p.append(link);
    const desc = b.querySelector('.library-block-content > p, p');
    const content = [p];
    if (desc && clean(desc.textContent)) {
      const d = document.createElement('p');
      d.textContent = clean(desc.textContent);
      content.push(d);
    }
    cells.push([content]);
  });

  if (!cells.length) return;
  const block = WebImporter.Blocks.createBlock(document, { name: 'library-index', cells });
  element.replaceWith(block);
}
