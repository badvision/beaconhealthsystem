import {
  loadHeader,
  loadFooter,
  decorateIcons,
  decorateSections,
  decorateBlocks,
  decorateTemplateAndTheme,
  waitForFirstImage,
  loadSection,
  loadSections,
  loadCSS,
  buildBlock,
  toClassName,
  getMetadata,
} from './aem.js';

if (window.trustedTypes && window.trustedTypes.createPolicy) {
  const innerTT = window.trustedTypes.createPolicy('tt-inner', {
    createHTML: (s) => s, // avoid stack overflow
  });

  window.trustedTypes.createPolicy('default', {
    createHTML: (input, type, sink) => {
      let processedInput = input;
      if (/srcdoc\s*=/i.test(processedInput)) {
        const doc = new DOMParser().parseFromString(innerTT.createHTML(processedInput), 'text/html');
        doc.querySelectorAll('iframe[srcdoc]').forEach((el) => el.removeAttribute('srcdoc'));
        processedInput = doc.body.innerHTML;
      }
      if (sink.includes('createContextualFragment') || sink.includes('Document write')) {
        const doc = new DOMParser().parseFromString(innerTT.createHTML(processedInput), 'text/html');
        doc.querySelectorAll('script').forEach((el) => el.remove());
        processedInput = doc.body.innerHTML;
      }
      return processedInput;
    },
    createScriptURL: (input) => input,
    createScript: (input) => input,
  });
}

/**
 * load fonts.css and set a session storage flag
 */
async function loadFonts() {
  await loadCSS(`${window.hlx.codeBasePath}/styles/fonts.css`);
  try {
    if (!window.location.hostname.includes('localhost')) sessionStorage.setItem('fonts-loaded', 'true');
  } catch (e) {
    // do nothing
  }
}

/**
 * Turns `/widgets/...` links into widget blocks.
 * @param {Element} main The container element
 */
function buildWidgetAutoBlocks(main) {
  const widgetLinks = [...main.querySelectorAll('a[href*="/widgets/"]')];
  widgetLinks.forEach((link) => {
    if (link.closest('.widget')) return;
    const newLink = link.cloneNode(true);
    const widgetBlock = buildBlock('widget', { elems: [newLink] });
    const p = link.closest('p');
    if (
      p
      && p.querySelectorAll('a').length === 1
      && p.querySelector('a') === link
      && p.textContent.trim() === link.textContent.trim()
    ) {
      p.replaceWith(widgetBlock);
    } else {
      link.replaceWith(widgetBlock);
    }
  });
}

/**
 * Builds all synthetic blocks in a container element.
 * @param {Element} main The container element
 */
function buildAutoBlocks(main) {
  try {
    // auto load `*/fragments/*` references
    const fragments = [...main.querySelectorAll('a[href*="/fragments/"]')].filter((f) => !f.closest('.fragment'));
    if (fragments.length > 0) {
      // eslint-disable-next-line import/no-cycle
      import('../blocks/fragment/fragment.js').then(({ loadFragment }) => {
        fragments.forEach(async (fragment) => {
          try {
            const { pathname } = new URL(fragment.href);
            const frag = await loadFragment(pathname);
            fragment.parentElement.replaceWith(...frag.children);
          } catch (error) {
            // eslint-disable-next-line no-console
            console.error('Fragment loading failed', error);
          }
        });
      });
    }
    buildWidgetAutoBlocks(main);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Auto Blocking failed', error);
  }
}

/**
 * Decorates formatted links to style them as buttons.
 * @param {HTMLElement} main The main container element
 */
function decorateButtons(main) {
  main.querySelectorAll('p a[href]').forEach((a) => {
    a.title = a.title || a.textContent;
    const p = a.closest('p');
    const text = a.textContent.trim();

    // quick structural checks
    if (a.querySelector('img') || p.textContent.trim() !== text) return;

    // skip URL display links
    try {
      if (new URL(a.href).href === new URL(text, window.location).href) return;
    } catch { /* continue */ }

    // require authored formatting for buttonization
    const strong = a.closest('strong');
    const em = a.closest('em');
    if (!strong && !em) return;

    p.className = 'button-wrapper';
    a.className = 'button';
    if (strong && em) { // high-impact call-to-action
      a.classList.add('accent');
      const outer = strong.contains(em) ? strong : em;
      outer.replaceWith(a);
    } else if (strong) {
      a.classList.add('primary');
      strong.replaceWith(a);
    } else {
      a.classList.add('secondary');
      em.replaceWith(a);
    }
  });
}

/**
 * Style values of a section, read from its (not yet loaded) section-metadata block.
 * @param {Element} section The section element
 * @returns {string[]} class names
 */
function sectionStyles(section) {
  // once its section-metadata block has loaded, a section carries its styles as classes (the
  // layout is re-run when wiring sections are inserted, while authored sections are loading)
  const classes = [...section.classList];
  const meta = section.querySelector('div.section-metadata');
  if (!meta) return classes;
  const row = [...meta.children].find((r) => r.children[0]
    && toClassName(r.children[0].textContent) === 'style');
  if (!row || !row.children[1]) return classes;
  return [...classes,
    ...row.children[1].textContent.split(',').map((v) => toClassName(v.trim())).filter(Boolean)];
}

/**
 * Sidebar layout: a section styled `sidebar` sits in a left column beside the sections that
 * follow it (the main column), up to the first trailing full-width band (related links:
 * pale-blue; recent news: light-gray with an article list). Sections stay direct children of
 * main (section styles keep working); the grid itself is CSS (desktop only, stacked on mobile).
 * Also marks the sidebar link to the current page.
 * @param {Element} main The main element
 */
/**
 * Right sidebar layout: a section styled `sidebar-right` (provider cards, services, locations)
 * comes after the main-column sections in source order; those sections (after the page-top
 * notice/breadcrumb strips) form a left ~70% column, the sidebar a right ~30% column spanning
 * their rows. Stacked (main first, sidebar after) on mobile.
 * @param {Element} main The main element
 * @param {Element[]} sections The main element's sections
 * @returns {boolean} true when a right sidebar was laid out
 */
function decorateRightSidebarLayout(main, sections) {
  const start = sections.findIndex((s) => sectionStyles(s).includes('sidebar-right'));
  if (start < 1) return false;
  const isTopStrip = (s) => !!s.querySelector(':scope > div > .alert-banner, :scope > div > .breadcrumbs, :scope > .alert-banner, :scope > .breadcrumbs')
    || s.classList.contains('alert-banner-container') || s.classList.contains('breadcrumbs-container');
  let first = start;
  while (first > 0 && !isTopStrip(sections[first - 1])) first -= 1;
  const column = sections.slice(first, start);
  if (!column.length) return false;

  main.classList.add('has-sidebar-right');
  let row = 1;
  sections.forEach((s, i) => {
    if (i === start) {
      s.style.gridRow = `${row - column.length} / span ${column.length}`;
      return; // the sidebar spans the rows of the main-column sections before it
    }
    if (i >= first && i < start) s.classList.add('sidebar-right-main');
    s.style.gridRow = String(row);
    row += 1;
  });
  return true;
}

function decorateSidebarLayout(main) {
  const sections = [...main.querySelectorAll(':scope > div.section')];
  // idempotent: a re-run (after wiring sections were inserted) starts from a clean grid
  main.classList.remove('has-sidebar', 'has-sidebar-right');
  sections.forEach((s) => {
    s.classList.remove('sidebar-main', 'sidebar-right-main');
    s.style.gridRow = '';
  });
  if (decorateRightSidebarLayout(main, sections)) return;
  const start = sections.findIndex((s) => sectionStyles(s).includes('sidebar'));
  if (start < 0) return;
  const sidebar = sections[start];
  const isTrailingBand = (s) => {
    const styles = sectionStyles(s);
    return styles.includes('pale-blue') || (styles.includes('light-gray') && !!s.querySelector('.article-list'));
  };
  let end = start + 1;
  while (end < sections.length && !isTrailingBand(sections[end])) end += 1;
  const column = sections.slice(start + 1, end);
  if (!column.length) return;

  main.classList.add('has-sidebar');
  sidebar.classList.add('sidebar');
  // explicit grid rows: the sidebar spans the rows of its main-column sections
  let row = 1;
  sections.forEach((s, i) => {
    if (i === start) {
      s.style.gridRow = `${row} / span ${column.length}`;
      return; // the first main-column section shares the sidebar's first row
    }
    if (i > start && i < end) s.classList.add('sidebar-main');
    s.style.gridRow = String(row);
    row += 1;
  });

  const here = window.location.pathname.replace(/\/+$/, '').split('/').pop();
  sidebar.querySelectorAll('a[href]').forEach((a) => {
    try {
      const path = new URL(a.href, window.location).pathname.replace(/\/+$/, '');
      if (here && path.split('/').pop() === here) a.setAttribute('aria-current', 'page');
    } catch (e) {
      // ignore invalid links
    }
  });
}

/**
 * News posts: a picture that starts a text paragraph floats left beside the text, one that ends
 * a text paragraph floats right (WordPress alignleft / alignright images; the importer places
 * them at the start or end of the paragraph they wrap).
 * @param {Element} main The main element
 */
function decorateInlineImages(main) {
  if (!document.body.classList.contains('news-article')) return;
  const isPicture = (n) => n.nodeType === Node.ELEMENT_NODE && !n.textContent.trim()
    && (n.tagName === 'PICTURE' || (n.tagName === 'A' && n.children.length === 1 && n.firstElementChild.tagName === 'PICTURE'));
  main.querySelectorAll('.default-content-wrapper > p').forEach((p) => {
    const nodes = [...p.childNodes]
      .filter((n) => !(n.nodeType === Node.TEXT_NODE && !n.textContent.trim()));
    if (nodes.length < 2 || !p.textContent.trim()) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (isPicture(first) && !isPicture(last)) {
      first.classList.add('inline-image', 'inline-image-left');
    } else if (isPicture(last) && !isPicture(first)) {
      last.classList.add('inline-image', 'inline-image-right');
      p.prepend(last); // a float must come before the text it wraps
    }
  });
}

/**
 * Tags default-content paragraphs by the element they follow, so CSS can style them without
 * sibling combinators. In the DA quick-edit canvas every paragraph and heading is wrapped in its
 * own editor box, so `h1 + p` stops matching there; a class set here survives the wrapping.
 *  - after-h1 / after-h1-2: the first and second paragraph after an h1 (event date and cost,
 *    location subtitle and status)
 *  - after-h3: the paragraph after an h3 (sidebar card text)
 *  - after-icon: the paragraph after an icon-only paragraph (badge label)
 * @param {Element} main The main element
 */
function decorateFollowers(main) {
  const isIconOnly = (el) => el.tagName === 'P' && !el.textContent.trim()
    && el.children.length === 1 && el.firstElementChild.tagName === 'PICTURE';
  main.querySelectorAll('.default-content-wrapper > p').forEach((p) => {
    const prev = p.previousElementSibling;
    if (!prev) return;
    if (prev.tagName === 'H1') p.classList.add('after-h1');
    else if (prev.tagName === 'P' && prev.classList.contains('after-h1')
      && prev.previousElementSibling?.tagName === 'H1') p.classList.add('after-h1-2');
    if (prev.tagName === 'H3') p.classList.add('after-h3');
    if (isIconOnly(prev)) p.classList.add('after-icon');
  });
}

/**
 * Decorates the main element.
 * @param {Element} main The main element
 */
// eslint-disable-next-line import/prefer-default-export
export function decorateMain(main) {
  decorateIcons(main);
  buildAutoBlocks(main);
  decorateSections(main);
  decorateSidebarLayout(main);
  decorateInlineImages(main);
  decorateBlocks(main);
  decorateButtons(main);
  decorateFollowers(main);
}

/**
 * Site notice: on the source the notice strip (section.header-notice) sits above the site
 * header. Authors keep it as the page's first section (a section holding only an alert-banner
 * strip, not the orange in-content callout); it is moved into a `.site-notice` container just
 * before <header>, so the header keeps its own reserved --nav-height box below it.
 * @param {Element} main The main element (not yet decorated)
 * @returns {Element|null} the notice container, or null when the page has no notice strip
 */
function extractSiteNotice(main) {
  const header = document.querySelector('body > header');
  const first = main.querySelector(':scope > div');
  if (!header || !first || first.children.length !== 1) return null;
  if (!first.firstElementChild.matches('div.alert-banner:not(.orange)')) return null;
  const notice = document.createElement('div');
  notice.className = 'site-notice';
  notice.append(first);
  header.before(notice);
  return notice;
}

/* ---------------------------------------------------------------------------------------------
 * Wire Blocks (docs/wiring.md): blocks created from /config/wiring.json bindings + the block bus.
 * The runtime is imported dynamically after the authored sections have loaded, so the critical
 * path (LCP) never waits for or competes with it; the wiring sheet is fetched once per page.
 * ------------------------------------------------------------------------------------------- */
let wiringRuntime = Promise.resolve(null);
let authoredSections = [];

/**
 * Starts the wiring runtime: imports it, registers the Sidekick toggle listener, fetches the
 * wiring sheet. Never rejects.
 */
function startWiringRuntime() {
  wiringRuntime = import('./wiring.js')
    .then(async (mod) => {
      mod.listenForWiringToggle(document);
      return { mod, wiring: await mod.loadWiring() };
    })
    .catch((error) => {
      // eslint-disable-next-line no-console
      console.error('Wiring runtime failed to load', error);
      return null;
    });
}

/**
 * Creates the page's wiring blocks as real EDS blocks (own sections, decorated like authored
 * ones, loaded by loadSections) and applies the wiring to the bus. Runs after the authored
 * sections have loaded; one failing block never halts the page.
 * @param {Element} main The main element
 */
async function decorateWiringBlocks(main) {
  const runtime = await wiringRuntime;
  if (!runtime || !runtime.wiring || !main) return;
  try {
    const { sections } = runtime.mod.instantiateWiringBlocks(main, runtime.wiring, {
      document,
      location: window.location,
      getMetadata,
      authored: authoredSections,
      decorateSections,
      decorateBlocks,
    });
    if (sections.length) decorateSidebarLayout(main);
    window.hlx.blockBus.setWiring(runtime.wiring);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Wiring blocks failed', error);
  }
}

/**
 * Registers authored blocks that export `wiringPorts`, then starts the bus (URL hydrate +
 * replay of values emitted before the wiring applied). Reuses the single wiring fetch.
 */
async function startWiringBus() {
  const runtime = await wiringRuntime;
  if (!runtime) return;
  try {
    await runtime.mod.registerAuthoredBlocks(document);
    // the consent source (consent-1) emits before the bus starts, so consent-gated embeds
    // get a decision with the first replay
    try {
      const { publishConsent } = await import('./consent.js');
      publishConsent(window.hlx.blockBus);
    } catch (error) {
      // embeds without a consent decision load as before
    }
    await window.hlx.blockBus.start({ wiring: runtime.wiring });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Block bus failed to start', error);
  }
}

/**
 * Loads everything needed to get to LCP.
 * @param {Element} doc The container element
 */
async function loadEager(doc) {
  // Spanish health library pages (/es/...) carry Language metadata
  document.documentElement.lang = getMetadata('language') || 'en';
  decorateTemplateAndTheme();
  const main = doc.querySelector('main');
  if (main) {
    // `insertAfter` indices address the authored sections, captured before anything moves
    authoredSections = [...main.children];
    const notice = extractSiteNotice(main);
    decorateMain(main);
    if (notice) decorateMain(notice);
    document.body.classList.add('appear');
    // the notice (text only) loads alongside the first content section, not ahead of its LCP image
    await Promise.all([
      notice ? loadSection(notice.querySelector('.section')) : null,
      main.querySelector('.section') ? loadSection(main.querySelector('.section'), waitForFirstImage) : null,
    ]);
  }

  try {
    /* if desktop (proxy for fast connection) or fonts already loaded, load fonts.css */
    if (window.innerWidth >= 900 || sessionStorage.getItem('fonts-loaded')) {
      loadFonts();
    }
  } catch (e) {
    // do nothing
  }
}

/**
 * Loads everything that doesn't need to be delayed.
 * @param {Element} doc The container element
 */
async function loadLazy(doc) {
  loadHeader(doc.querySelector('body > header'));

  const main = doc.querySelector('main');
  await loadSections(main);
  // Wire Blocks: started once the authored sections are loaded (LCP can sit in the second
  // section, e.g. hero/article header; measured: an earlier start cost ~8 ms LCP locally),
  // then the wiring sections are inserted and loaded like authored ones
  startWiringRuntime();
  await decorateWiringBlocks(main);
  await loadSections(main); // loads the inserted wiring sections (no-op when there are none)

  const { hash } = window.location;
  const element = hash ? doc.getElementById(hash.substring(1)) : false;
  if (hash && element) element.scrollIntoView();

  loadFooter(doc.querySelector('body > footer'));

  loadCSS(`${window.hlx.codeBasePath}/styles/lazy-styles.css`);
  loadFonts();
  startWiringBus(); // all section blocks are decorated by now; never rejects
}

/**
 * Loads everything that happens a lot later,
 * without impacting the user experience.
 */
function loadDelayed() {
  import('./consent-check.js');
  // floating Wire Blocks pill: authoring contexts only (localhost, preview, Sidekick)
  import('./wiring-control.js').then(({ mountWiringControl }) => mountWiringControl());
  // load anything that can be postponed to the latest here
}

async function loadPage() {
  await loadEager(document);
  await loadLazy(document);
  loadDelayed();
}

loadPage();
