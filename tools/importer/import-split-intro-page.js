/* eslint-disable */
/* global WebImporter */

import alertBannerParser from './parsers/alert-banner.js';
import columnsMediaParser from './parsers/columns-media.js';
import cardsTeaserParser from './parsers/cards-teaser.js';
import venueDetailsParser from './parsers/venue-details.js';
import eventListParser from './parsers/event-list.js';
import beaconButtonsTransformer from './transformers/beacon-buttons.js';
import beaconCleanupTransformer from './transformers/beacon-cleanup.js';
import beaconEventsTransformer from './transformers/beacon-events.js';
import beaconLinksTransformer from './transformers/beacon-links.js';
import beaconNewsTransformer from './transformers/beacon-news.js';
import beaconSectionsTransformer from './transformers/beacon-sections.js';
import beaconWiringTransformer from './transformers/beacon-wiring.js';
import { limitPath } from './links/rewrite.js';

const PAGE_TEMPLATE = {
  "name": "split-intro-page",
  "urls": [
    "https://www.beaconhealthsystem.org/for-current-associates/",
    "https://www.beaconhealthsystem.org/venue/39994/"
  ],
  "description": "Page opening with a side-by-side intro split (text beside media), followed by content sections",
  "blocks": [
    {
      "name": "alert-banner",
      "instances": [
        "section.header-notice"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/for-current-associates/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/39994/": [
          "body > div.wrapper > div > section"
        ]
      }
    },
    {
      "name": "columns-media",
      "instances": [
        "div.services-page-patient-header"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/for-current-associates/": [
          "body > div.wrapper > div > div > div > div.services-page-patient-header.section-beacon.bright-blue"
        ]
      }
    },
    {
      "name": "cards-teaser",
      "instances": [
        "#yext-associate-service-cards > div.associates-popular-resources",
        "#yext-associate-service-cards > div.associates-resources",
        "div.be-related-link-container"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/for-current-associates/": [
          "#yext-associate-service-cards > div.associates-popular-resources",
          "#yext-associate-service-cards > div.associates-resources",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/39994/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ]
      }
    },
    {
      "name": "venue-details",
      "instances": [
        "div.tribe-events-view div.tribe-events-pro-venue__meta"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/venue/39994/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ]
      }
    },
    {
      "name": "event-list",
      "instances": [
        "div.tribe-events-view .tribe-events-c-top-bar",
        "div.tribe-events-view .tribe-events-c-subscribe-dropdown__container"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/venue/39994/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-address-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "notice",
      "name": "notice",
      "selector": [
        "section.header-notice"
      ],
      "style": null,
      "blocks": [
        "alert-banner"
      ],
      "defaultContent": []
    },
    {
      "id": "intro",
      "name": "split intro (text beside media)",
      "selector": [
        "div.services-page-patient-header"
      ],
      "style": "pale-blue, split-intro",
      "blocks": [
        "columns-media"
      ],
      "defaultContent": [
        "#yext-associate-service-cards > div:nth-of-type(4)",
        "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-block-header",
        "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__content-title",
        "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > nav"
      ]
    },
    {
      "id": "popular",
      "name": "popular resources cards",
      "selector": [
        "#yext-associate-service-cards > div.associates-popular-resources"
      ],
      "style": "service-cards",
      "blocks": [
        "cards-teaser"
      ],
      "defaultContent": []
    },
    {
      "id": "resources-bar",
      "name": "orange resources heading bar",
      "selector": [
        "#yext-associate-service-cards > div:nth-of-type(4)"
      ],
      "style": "orange, slim",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "resources",
      "name": "resource cards",
      "selector": [
        "#yext-associate-service-cards > div.associates-resources"
      ],
      "style": "service-cards",
      "blocks": [
        "cards-teaser"
      ],
      "defaultContent": []
    },
    {
      "id": "events",
      "name": "venue events view (venue meta, events at this venue)",
      "selector": [
        "div.tribe-events-view"
      ],
      "style": null,
      "blocks": [
        "venue-details",
        "event-list"
      ],
      "defaultContent": []
    },
    {
      "id": "related-links",
      "name": "related links",
      "selector": [
        "div.be-ix-link-block"
      ],
      "style": "pale-blue",
      "blocks": [
        "cards-teaser"
      ],
      "defaultContent": []
    }
  ],
  "pageCleanup": {
    "https://www.beaconhealthsystem.org/for-current-associates/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/39994/": [
      "div.geo-modal"
    ]
  }
};

const parsers = {
  'alert-banner': alertBannerParser,
  'columns-media': columnsMediaParser,
  'cards-teaser': cardsTeaserParser,
  'venue-details': venueDetailsParser,
  'event-list': eventListParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [beaconSectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections ({sitename}-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
const transformers = [beaconButtonsTransformer, beaconCleanupTransformer, beaconEventsTransformer, beaconLinksTransformer, beaconNewsTransformer, beaconWiringTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
// Catalog selectors (pageInstances, pageCleanup) count the <script> and <hr> elements the importer
// removes before transform, so a catalog template finds its targets in preprocess.
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
  const pageKey = (u) => {
    try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
    catch { return u; }
  };
  const key = pageKey(url);
  const claim = (blockDef, selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch { return; }
    matches.forEach((element) => {
      if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
      pageBlocks.push({ name: blockDef.name, selector, element });
    });
  };
  template.blocks.forEach((blockDef) => {
    const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
    (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
  });
  template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
  return pageBlocks;
}

// Runs the early transformers, then marks each block and section target with an attribute: the
// importer re-creates the body before transform, so only attributes survive, not element references.
function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers('beforeTransform', document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute('data-excat-block', String(i));
    return { name, selector };
  });
  const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
    const target = (section.selector || []).map((s) => { try { return document.querySelector(s); } catch { return null; } }).find(Boolean);
    if (!target) return section;
    target.setAttribute('data-excat-section', String(i));
    return { ...section, selector: [`[data-excat-section="${i}"]`] };
  });
  params.targets = { blocks, template: { ...PAGE_TEMPLATE, sections } };
}

export default {
  // Live page hook (run by run-bulk-import before the transform): transformers may expose an async
  // onLoad (e.g. scroll lazily rendered Yext lists into the DOM).
  onLoad: async (payload) => {
    for (const fn of transformers) {
      if (typeof fn.onLoad === 'function') {
        try { await fn.onLoad(payload); } catch (e) { console.error('Transformer onLoad failed:', e); }
      }
    }
  },
  preprocess: (payload) => {
    if (CATALOG) markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

    if (!params.targets) markPageTargets(payload);
    const pageBlocks = params.targets.blocks
      .map((block, i) => ({ ...block, element: document.querySelector(`[data-excat-block="${i}"]`) }))
      .filter((block) => block.element);
    executeTransformers('beforeTransform', main, { ...payload, pageBlocks }, lateTransformers);

    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      const parser = parsers[block.name];
      if (!parser) return;
      try { parser(block.element, { document, url, params }); }
      catch (e) { console.error(`Failed to parse ${block.name} (${block.selector}):`, e); }
    });

    executeTransformers('afterTransform', main, payload);

    main.appendChild(document.createElement('hr'));
    WebImporter.rules.createMetadata(main, document);
    // Transformers may extend the page metadata block (e.g. news post Date/Author/Category/Tags).
    executeTransformers('afterMetadata', main, payload);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // A fragment's nodes left `main` before afterTransform: finalize it the same way, without the
    // page-only section breaks and metadata.
    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
    });

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    // document names over 100 characters are cut at a whole word (links/rewrite.js limitPath)
    const path = limitPath(WebImporter.FileUtils.sanitizePath(rawPath === '' ? '/index' : rawPath));

    return [{
      element: main,
      path,
      report: {
        title: document.title,
        template: PAGE_TEMPLATE.name,
        blocks: pageBlocks.map((b) => b.name),
        // Wire Blocks: dynamic blocks moved to the wiring sheet (beacon-wiring transformer)
        wiringVersion: 1,
        wiring: params.wiring || [],
        // beacon-links: links that stay on the source (unresolved / dead / unknown location)
        unresolvedLinks: params.unresolvedLinks || [],
      },
    }, ...params.fragments];
  },
};
