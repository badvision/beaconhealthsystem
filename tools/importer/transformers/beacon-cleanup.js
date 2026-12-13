/* eslint-disable */
/* global WebImporter */

/**
 * Beacon Health System cleanup transformer.
 *
 * beforeTransform: ONLY replays catalog-captured cleanup (per-page pageCleanup
 * selectors from the template, then the catalog-wide popup/modal rules for pages
 * not already covered). Block selectors were captured with the site chrome in
 * place, so nothing else is removed before parsing.
 *
 * afterTransform: removes site chrome (header, nav, mobile menu, footer, skip
 * links, cookie/consent, tracking scripts/iframes, Yext search overlay, etc.).
 * Header and footer are migrated separately as fragments.
 */

const ORIGIN = 'https://www.beaconhealthsystem.org';

// migration-work/catalog-template.json cleanup.rules[] with the (normalized)
// pages each rule was already captured on via pageCleanup.
const CATALOG_RULES = [
  {
    rule: 'body [class*="modal"]:not(nav *)',
    pages: [
      '/2018-annual-report', '/bariatric-surgery-services', '/beacon-food-relief-collaborative',
      '/beacon-urology-care', '/breast-cancer', '/complete-cancer-care', '/complete-heart-care',
      '/finess', '/heart-education-and-resources', '/heart-vascular-stroke-care', '/ian',
      '/infusion-therapy', '/laboratory-services', '/laurie', '/library', '/mammography', '/martin',
      '/neurological-care-team', '/neurological-care', '/neurology', '/news', '/nutritional-counseling',
      '/partner-of-notre-dame-athletics', '/ready-to-serve', '/rehabilitation-care-team',
      '/rehabilitation-services', '/safety-quality', '/services/family-medicine',
      '/services/medical/is-it-the-flu-a-cold-rsv-or-covid', '/spine-back-pain-treatments',
      '/stroke-education-and-resources-2', '/transforming-community-health',
      '/tree-of-love-mammogram-financial-assistance-program', '/vascular-care', '/womens-health',
    ].map((p) => `${ORIGIN}${p}`),
  },
  {
    rule: 'body [class*="popup"]:not(nav *)',
    pages: [
      '/complete-cancer-care', '/heart-vascular-stroke-care', '/neurological-care',
      '/rehabilitation-services',
    ].map((p) => `${ORIGIN}${p}`),
  },
];

/** origin + path, no trailing slash (same normalization as pageInstances). */
function normalizeUrl(u) {
  if (!u) return '';
  try {
    const url = new URL(u, ORIGIN);
    const path = url.pathname.replace(/\/+$/, '');
    return `${url.origin}${path}`;
  } catch (e) {
    return String(u).split(/[?#]/)[0].replace(/\/+$/, '');
  }
}

function pathOf(normalized) {
  try {
    return new URL(normalized).pathname.replace(/\/+$/, '');
  } catch (e) {
    return normalized;
  }
}

function currentPageUrl(payload, document) {
  const params = (payload && payload.params) || {};
  const candidates = [
    params.originalURL,
    payload && payload.originalURL,
    payload && payload.url,
    document && document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
    document && document.location && document.location.href,
  ];
  for (let i = 0; i < candidates.length; i += 1) {
    const c = candidates[i];
    if (c && !/^about:/.test(c)) return normalizeUrl(c);
  }
  return '';
}

/** Match a normalized page URL against a list of URLs: exact first, then by path. */
function urlInList(pageUrl, list) {
  if (!pageUrl) return false;
  const norm = list.map(normalizeUrl);
  if (norm.includes(pageUrl)) return true;
  const p = pathOf(pageUrl);
  return norm.some((u) => pathOf(u) === p);
}

function findPageCleanup(pageCleanup, pageUrl) {
  if (!pageCleanup || !pageUrl) return null;
  const keys = Object.keys(pageCleanup);
  let key = keys.find((k) => normalizeUrl(k) === pageUrl);
  if (!key) {
    const p = pathOf(pageUrl);
    key = keys.find((k) => pathOf(normalizeUrl(k)) === p);
  }
  return key ? pageCleanup[key] : null;
}

function safeQueryAll(root, selector) {
  try {
    return Array.from(root.querySelectorAll(selector));
  } catch (e) {
    return [];
  }
}

/** Elements that hold authorable content and must never be removed by catalog rules. */
function protectedRoots(document, template) {
  const roots = safeQueryAll(document, 'main');
  const sections = (template && template.sections) || [];
  sections.forEach((s) => {
    const sels = Array.isArray(s.selector) ? s.selector : [s.selector];
    sels.filter(Boolean).forEach((sel) => {
      const el = safeQueryAll(document, sel)[0];
      if (el) roots.push(el);
    });
  });
  return roots;
}

function beforeCleanup(document, payload) {
  const template = (payload && payload.template) || {};
  const pageUrl = currentPageUrl(payload, document);

  // 1. Replay per-page pageCleanup selectors, in order; only exact single matches.
  // The catalog's `[class*="popup"]` rule also captured the WP Video Popup *trigger* links
  // (a.wp-video-popup: image + name + quote story cards in div.blog-three-up, linking to
  // YouTube) — those are content; only the popup overlay (div.wp-video-popup-wrapper) is chrome.
  // Triggers with href="#" open the dialog's iframe (data-wp-video-popup-url): keep that video as
  // the link target before the dialog is removed.
  safeQueryAll(document, '.wp-video-popup-wrapper iframe[data-wp-video-popup-url]').forEach((ifr) => {
    const scope = ifr.closest('.wp-video-popup-wrapper').parentElement;
    const trigger = scope && Array.from(scope.querySelectorAll('a.wp-video-popup'))
      .find((a) => !a.getAttribute('href') || a.getAttribute('href') === '#');
    if (!trigger) return;
    let url = ifr.getAttribute('data-wp-video-popup-url') || '';
    const yt = url.match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]+)/);
    url = yt ? `https://www.youtube.com/watch?v=${yt[1]}` : url.replace(/([?&])autoplay=1&?/, '$1').replace(/[?&]$/, '');
    if (url) trigger.setAttribute('href', url);
  });
  const isPopupTrigger = (el) => !el.matches('.wp-video-popup-wrapper') && (el.matches('a.wp-video-popup, .blog-card, .blog-three-up')
    || !!el.closest('.blog-card') || !!el.querySelector('a.wp-video-popup, .blog-card'));
  const selectors = findPageCleanup(template.pageCleanup, pageUrl) || [];
  selectors.forEach((sel) => {
    const matches = safeQueryAll(document, sel);
    if (matches.length === 1 && !isPopupTrigger(matches[0])) matches[0].remove();
  });

  // 1b. Mobile-only duplicate: pages with `.desktop-titles-row` rows (shown >=768px) repeat the
  // same headings in a WPBakery accordion row that the page CSS hides on desktop
  // (patients-and-visitors). Keep the desktop rows, drop the duplicate accordion row.
  const titles = new Set(safeQueryAll(document, '.desktop-titles-row :is(h1, h2, h3, h4)')
    .map((h) => h.textContent.replace(/\s+/g, ' ').trim().toLowerCase()).filter(Boolean));
  if (titles.size) {
    safeQueryAll(document, '#wpb-content-root > .vc_row:not(.desktop-titles-row)').forEach((row) => {
      const acc = row.querySelector('.q_accordion_holder');
      if (!acc) return;
      const heads = safeQueryAll(acc, '.title-holder')
        .map((h) => h.textContent.replace(/\s+/g, ' ').trim().toLowerCase()).filter(Boolean);
      // most accordion titles repeat a desktop row heading (one may be reworded)
      const repeated = heads.filter((t) => titles.has(t)).length;
      if (heads.length && repeated * 2 > heads.length) row.remove();
    });
  }

  // 2. Catalog-wide rules, outside main/content, only on pages not already covered.
  const roots = protectedRoots(document, template);
  CATALOG_RULES.forEach(({ rule, pages }) => {
    if (urlInList(pageUrl, pages)) return;
    safeQueryAll(document, rule).forEach((el) => {
      if (!el.isConnected) return;
      const insideContent = roots.some((r) => r === el || r.contains(el));
      const wrapsContent = roots.some((r) => el.contains(r));
      if (insideContent || wrapsContent) return;
      el.remove();
    });
  });
}

/**
 * Yext Pages pages (www URLs that redirect to locations./providers.beaconhealthsystem.org, e.g.
 * /elkhart-general-emergency-department/, /provider-results/): normalise the hero heading and status line before
 * parsing. h1.Hero-title holds brand + geo spans -> <h1>brand</h1><p>geo</p>; the live
 * "Open 24 Hours" + timezone status -> one paragraph; bare banner links get a paragraph.
 * No-op on WordPress pages.
 */
function yextPagesLocation(document) {
  const hero = document.querySelector('.Main-content > .Hero');
  if (!hero) return;
  // Yext Pages markup uses relative hrefs (../../state); resolve them against the canonical
  // locations.beaconhealthsystem.org URL so they do not become broken relative EDS links
  const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href')
    || document.querySelector('meta[property="og:url"]')?.getAttribute('content') || '';
  if (/^https?:\/\//.test(canonical)) {
    document.querySelectorAll('a[href]').forEach((a) => {
      const href = a.getAttribute('href');
      if (!href || /^(https?:|mailto:|tel:|#|javascript:)/i.test(href)) return;
      try { a.setAttribute('href', new URL(href, canonical).href); } catch (e) { /* keep */ }
    });
  }
  // the live open-status line and its timezone are separate inline elements without a space
  document.querySelectorAll('.Hero-timezone, .Teaser-timezone').forEach((tz) => {
    tz.before(document.createTextNode(' '));
  });
  // Yext analytics pixel
  document.querySelectorAll('img[src*="realtimeanalytics.yext.com"]').forEach((i) => i.remove());
  const h1 = hero.querySelector('h1.Hero-title');
  const brand = h1 && h1.querySelector('.LocationName-brand');
  const geo = h1 && h1.querySelector('.LocationName-geo');
  if (h1 && brand && geo) {
    const nh = document.createElement('h1');
    nh.textContent = brand.textContent.replace(/\s+/g, ' ').trim();
    const p = document.createElement('p');
    p.textContent = geo.textContent.replace(/\s+/g, ' ').trim();
    h1.replaceWith(nh, p);
  }
  const open = hero.querySelector('.Hero-open');
  if (open) {
    const status = open.querySelector('.Hours-statusText') || open.querySelector('.c-hours-today');
    const tz = open.querySelector('.Hero-timezone');
    const text = [status && status.textContent, tz && tz.textContent]
      .map((t) => (t || '').replace(/\s+/g, ' ').trim()).filter(Boolean).join(' ');
    const p = document.createElement('p');
    p.textContent = text;
    if (text) open.replaceChildren(p);
    else open.remove();
  }
  document.querySelectorAll('.NotificationBanner > a, .Nearby-linkWrapper > a, .Nearby-linkWrapper > strong').forEach((a) => {
    if (a.parentElement.tagName === 'P') return;
    const p = document.createElement('p');
    a.replaceWith(p);
    p.append(a);
  });
  document.querySelectorAll('svg.Icon, .Button-icon').forEach((i) => i.remove());
  // provider directory (providers.beaconhealthsystem.org): screen-reader letter index, the
  // decorative 10%-opacity star image, and the per-state counts that the page shows from
  // data-count via CSS (::after) -> visible text after the link
  document.querySelectorAll('.Main-content > .sr-only, img.Hero-featureImage, .Hero-featureImageContainer')
    .forEach((n) => n.remove());
  // plain-text descriptions with blank-line paragraph breaks (white-space: pre-line on the source)
  document.querySelectorAll('.Hero-providersDescription').forEach((d) => {
    if (d.children.length) return;
    const parts = d.textContent.split(/\n\s*\n/).map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
    if (parts.length < 2) return;
    d.replaceChildren(...parts.map((t) => {
      const p = document.createElement('p');
      p.textContent = t;
      return p;
    }));
  });
  document.querySelectorAll('a.Directory-listLink[data-count]').forEach((a) => {
    const count = (a.getAttribute('data-count') || '').trim();
    if (count) a.after(document.createTextNode(` ${count}`));
  });
}

function afterCleanup(document) {
  WebImporter.DOMUtils.remove(document, [
    // Yext Pages chrome: yellow 'Alerts' header bar, mobile duplicate breadcrumbs, skip anchors
    '.Banner.Banner--yellow',
    '.Main-breadcrumbs.l-visible-only-xs',
    'a#skip-nav',
    'a#first-anchor',
    // site header / nav / mobile menu (migrated as fragment)
    'header:not(.tribe-events-header)',
    '.header-upper',
    'nav.header-lower',
    '#header-menu',
    '.header-menu-container',
    // footer (migrated as fragment)
    'footer.beacon-footer',
    'footer',
    '.sticky-mobile-footer',
    // Yext search overlay chrome
    '.yext-search-bar',
    '#yext-search-form',
    '#yext-search-form-mobile',
    '.yxt-Answers-component',
    // sidebar mobile toggle (display:none on desktop; EDS stacks the sidebar on mobile instead)
    'a.btnSidebar',
    // skip links / a11y live regions
    'a.skip-link',
    'a[href="#content"].screen-reader-text',
    '.a11y-speak-intro-text',
    '.a11y-speak-region',
    // cookie / consent
    '#onetrust-consent-sdk',
    '#onetrust-banner-sdk',
    '[id*="cookie-notice"]',
    '[class*="cookie-consent"]',
    '[class*="cookie-banner"]',
    '#CybotCookiebotDialog',
    // slider controls (slick)
    'ul.slick-dots',
    '.slick-arrow',
    // tracking / SDK capsules
    '#be_sdkms_capsule',
    '[id="be:sdk_is"]',
    '#fit-vids-style',
    // non-content
    'script',
    'style',
    'noscript',
    'link',
    'iframe[src*="googletagmanager"]',
    'iframe[src*="doubleclick"]',
    'iframe[src*="facebook.com/tr"]',
    'iframe[style*="display: none"]',
    'iframe[style*="display:none"]',
    'iframe[width="0"]',
    'iframe[height="0"]',
  ]);

  // Script-injected consent banner ("We Value Your Privacy") has no stable id: find its heading,
  // then remove the outermost ancestor that still only holds the banner (it has Accept/Reject text).
  document.querySelectorAll('h1, h2, h3, h4, p, div, span').forEach((el) => {
    if (!el.isConnected || !/^\s*We Value Your Privacy\s*$/i.test(el.textContent)) return;
    let box = el;
    while (box.parentElement && box.parentElement !== document.body
      && box.parentElement.textContent.length < 1500
      && /accept/i.test(box.parentElement.textContent)) {
      box = box.parentElement;
    }
    if (/accept|reject/i.test(box.textContent) || box === el) {
      // when the banner was flattened, also drop its following siblings up to the privacy link
      if (box === el) {
        let next = el.nextElementSibling;
        while (next && /cookies|accept|reject|preferences|privacy policy/i.test(next.textContent)
          && next.textContent.length < 600) {
          const after = next.nextElementSibling;
          next.remove();
          next = after;
        }
      }
      box.remove();
    }
  });

  // strip tracking attributes
  document.querySelectorAll('*').forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      if (/^data-(gtm|wpr|rocket|ga|track)/i.test(attr.name)) el.removeAttribute(attr.name);
    });
  });
}

export default function transform(hookName, element, payload) {
  const document = (payload && payload.document) || (element && element.ownerDocument) || element;
  if (hookName === 'beforeTransform') {
    beforeCleanup(document, payload);
    yextPagesLocation(document);
    // Health library section hubs (/library/<section>/, /es/libreria/<seccion>/): the A-Z item
    // list (div.beacon-index > .library-card title + teaser) is licensed Mayo Clinic (MFMER)
    // content and is not copied; the library-index parser builds the hub shell from the h1.
    document.querySelectorAll('.mayo-inner-page .library-main .beacon-index').forEach((el) => el.remove());
    // Mayo dynamic search cards embedded in Beacon pages (div.mayo-dynamic-cards: 'Health Library:
    // <term>' + slider of Mayo item titles/abstracts): the items are licensed Mayo content and are
    // not copied; only the heading stays (the library-index parser adds links to the hubs)
    document.querySelectorAll('.mayo-dynamic-cards').forEach((w) => {
      [...w.children].forEach((c) => { if (!c.matches('h1, h2, h3, h4, h5, h6')) c.remove(); });
    });
    // Email obfuscation plugin: <span class="__eae_cssd"> holds the address reversed and the live
    // site flips it back with CSS (direction: rtl). Write the readable address instead.
    document.querySelectorAll('span.__eae_cssd').forEach((span) => {
      span.replaceWith(document.createTextNode(Array.from(span.textContent).reverse().join('')));
    });
  }
  if (hookName === 'afterTransform') {
    afterCleanup(document);
  }
  if (hookName === 'afterMetadata') {
    // Spanish pages (/es/..., source <html lang="es">): Language metadata (scripts.js sets html lang)
    const url = (payload && payload.params && payload.params.originalURL) || (payload && payload.url) || '';
    let path = '';
    try { path = new URL(url).pathname; } catch (e) { /* keep */ }
    const meta = [...element.querySelectorAll('table')].reverse()
      .find((t) => /^metadata$/i.test(((t.querySelector('tr') || {}).textContent || '').trim()));
    if (/^\/es\//.test(path) && meta && !/language/i.test(meta.textContent)) {
      const tr = document.createElement('tr');
      ['Language', 'es'].forEach((v) => { const td = document.createElement('td'); td.textContent = v; tr.append(td); });
      (meta.querySelector('tbody') || meta).append(tr);
    }
  }
}

/**
 * Live-page hook: the Yext services list (/services/ #yext-results) renders 24 cards and adds the
 * rest only when the page is scrolled to the bottom (144 cards). Scroll until the card count is
 * stable so the cards-teaser parser sees the whole list. No-op on other pages.
 */
transform.onLoad = async ({ document }) => {
  const list = document.querySelector('#yext-results');
  if (!list) return;
  const win = document.defaultView;
  const count = () => list.querySelectorAll('.service-card').length;
  let last = count();
  let stable = 0;
  for (let i = 0; i < 30 && stable < 3; i += 1) {
    win.scrollTo(0, document.body.scrollHeight);
    // eslint-disable-next-line no-await-in-loop
    await new Promise((r) => { setTimeout(r, 1000); });
    const n = count();
    stable = n === last ? stable + 1 : 0;
    last = n;
  }
  win.scrollTo(0, 0);
};
