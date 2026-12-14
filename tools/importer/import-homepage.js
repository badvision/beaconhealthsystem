/* eslint-disable */
/* global WebImporter */

import alertBannerParser from './parsers/alert-banner.js';
import heroBannerParser from './parsers/hero-banner.js';
import locationPersonalizeParser from './parsers/location-personalize.js';
import cardsIconParser from './parsers/cards-icon.js';
import cardsTeaserParser from './parsers/cards-teaser.js';
import urgentCareQueueParser from './parsers/urgent-care-queue.js';
import locationCardsParser from './parsers/location-cards.js';
import columnsMediaParser from './parsers/columns-media.js';
import articleListParser from './parsers/article-list.js';
import beaconButtonsTransformer from './transformers/beacon-buttons.js';
import beaconCleanupTransformer from './transformers/beacon-cleanup.js';
import beaconEventsTransformer from './transformers/beacon-events.js';
import beaconLinksTransformer from './transformers/beacon-links.js';
import beaconNewsTransformer from './transformers/beacon-news.js';
import beaconSectionsTransformer from './transformers/beacon-sections.js';
import beaconWiringTransformer from './transformers/beacon-wiring.js';
import { limitPath } from './links/rewrite.js';

const PAGE_TEMPLATE = {
  "name": "homepage",
  "urls": [
    "https://www.beaconhealthsystem.org/"
  ],
  "description": "Site homepage: text-on-photo hero, location personalisation, feature sections, card rows and news teasers",
  "blocks": [
    {
      "name": "alert-banner",
      "instances": [
        "section.header-notice"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/": [
          "body > div.wrapper > div > section"
        ]
      }
    },
    {
      "name": "hero-banner",
      "instances": [
        "#wpb-content-root div.hero-section"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/": [
          "#wpb-content-root > div:nth-child(1)"
        ]
      }
    },
    {
      "name": "location-personalize",
      "instances": [
        "div.location-overwrite-section div.location-overwrite"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.location-overwrite-section > div > div > div > div > div:nth-child(1)"
        ]
      }
    },
    {
      "name": "cards-icon",
      "instances": [
        "div.location-overwrite-section div.common-action-items",
        "#wpb-content-root div.condition-tiles"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.location-overwrite-section > div > div > div > div > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element"
        ]
      }
    },
    {
      "name": "cards-teaser",
      "instances": [
        "#wpb-content-root div.service-action-box-section",
        "div.be-related-link-container"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.section-beacon-light-gray.home > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > div",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ]
      }
    },
    {
      "name": "urgent-care-queue",
      "instances": [
        "#wpb-content-root div.medpoint-locations"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue.home > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element"
        ]
      }
    },
    {
      "name": "location-cards",
      "instances": [
        "#yext-location-cards > div.scroller"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ]
      }
    },
    {
      "name": "columns-media",
      "instances": [
        "#wpb-content-root > div.section-beacon-berry div.vc_row.vc_inner"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-berry"
        ]
      }
    },
    {
      "name": "article-list",
      "instances": [
        "div.inspiring-stories-container > div",
        "div.latest_post_holder",
        "div.qode-blog-carousel-titled > div.qode-bct-posts-holder"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.spotlight-row > div > div > div > div > div > div > div > div > div > div > div > div > div"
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
      "id": "row-1",
      "name": "home hero (eyebrow, hidden h1, intro, Schedule Today)",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(1)"
      ],
      "style": "home-hero",
      "blocks": [
        "hero-banner"
      ],
      "defaultContent": []
    },
    {
      "id": "row-2",
      "name": "Set My Location panel + quick action links",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(2)"
      ],
      "style": "home-personalize",
      "blocks": [
        "location-personalize",
        "cards-icon"
      ],
      "defaultContent": []
    },
    {
      "id": "row-3",
      "name": "blue promo bar (Transforming community health)",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(3)"
      ],
      "style": "home-promo",
      "blocks": [],
      "defaultContent": [
        "#wpb-content-root > div:nth-child(3)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.section-beacon-light-gray.home > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > h3",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.section-beacon-light-gray.home > div > div > div > div > div > div > div > div > div > div:nth-child(2)",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue.home > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-child(7) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#yext-location-cards > div.location-title",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.spotlight-row > div > div > div > div > div > div > div > div > div > div > div > div > h3",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.spotlight-row > div > div > div > div > div > div > div > div > div > div > div > p",
        "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-block-header"
      ]
    },
    {
      "id": "row-4",
      "name": "Be in control of your wellness service cards",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(4)"
      ],
      "style": "home-wellness",
      "blocks": [
        "cards-teaser"
      ],
      "defaultContent": []
    },
    {
      "id": "row-5",
      "name": "providers intro + condition tiles",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(5)"
      ],
      "style": "home-providers",
      "blocks": [
        "cards-icon"
      ],
      "defaultContent": []
    },
    {
      "id": "row-6",
      "name": "urgent care queue (MedPoint)",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(6)"
      ],
      "style": "home-urgent",
      "blocks": [
        "urgent-care-queue"
      ],
      "defaultContent": []
    },
    {
      "id": "row-7",
      "name": "emergency intro + Yext location cards",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(7)"
      ],
      "style": "home-emergency",
      "blocks": [
        "location-cards"
      ],
      "defaultContent": []
    },
    {
      "id": "row-8",
      "name": "career row (berry)",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(8)"
      ],
      "style": "home-careers",
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "row-9",
      "name": "recent news and inspiring stories",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(9)"
      ],
      "style": "home-news",
      "blocks": [
        "article-list"
      ],
      "defaultContent": []
    },
    {
      "id": "related-links",
      "name": "related information",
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
    "https://www.beaconhealthsystem.org/": [
      "div.geo-modal"
    ]
  }
};

const parsers = {
  'alert-banner': alertBannerParser,
  'hero-banner': heroBannerParser,
  'location-personalize': locationPersonalizeParser,
  'cards-icon': cardsIconParser,
  'cards-teaser': cardsTeaserParser,
  'urgent-care-queue': urgentCareQueueParser,
  'location-cards': locationCardsParser,
  'columns-media': columnsMediaParser,
  'article-list': articleListParser,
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
