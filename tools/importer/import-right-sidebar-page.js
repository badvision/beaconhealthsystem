/* eslint-disable */
/* global WebImporter */

import alertBannerParser from './parsers/alert-banner.js';
import breadcrumbsParser from './parsers/breadcrumbs.js';
import cardsProviderParser from './parsers/cards-provider.js';
import locationCardsParser from './parsers/location-cards.js';
import articleListParser from './parsers/article-list.js';
import cardsTeaserParser from './parsers/cards-teaser.js';
import beaconButtonsTransformer from './transformers/beacon-buttons.js';
import beaconCleanupTransformer from './transformers/beacon-cleanup.js';
import beaconEventsTransformer from './transformers/beacon-events.js';
import beaconLinksTransformer from './transformers/beacon-links.js';
import beaconNewsTransformer from './transformers/beacon-news.js';
import beaconSectionsTransformer from './transformers/beacon-sections.js';
import beaconWiringTransformer from './transformers/beacon-wiring.js';
import { limitPath } from './links/rewrite.js';

const PAGE_TEMPLATE = {
  "name": "right-sidebar-page",
  "urls": [
    "https://www.beaconhealthsystem.org/colonoscopy/",
    "https://www.beaconhealthsystem.org/low-dose-ct-scan/",
    "https://www.beaconhealthsystem.org/pediatric-neurosurgery/"
  ],
  "description": "Two-column page with main content on the left and a 30% right sidebar of provider cards and callouts",
  "blocks": [
    {
      "name": "alert-banner",
      "instances": [
        "section.header-notice"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/colonoscopy/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/low-dose-ct-scan/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/pediatric-neurosurgery/": [
          "body > div.wrapper > div > section"
        ]
      }
    },
    {
      "name": "breadcrumbs",
      "instances": [
        "#breadcrumbs",
        "div.beacon_breadcrumbs"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/colonoscopy/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/low-dose-ct-scan/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/pediatric-neurosurgery/": [
          "#breadcrumbs"
        ]
      }
    },
    {
      "name": "cards-provider",
      "instances": [
        "#yext-provider-cards > div.providers-slider"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/colonoscopy/": [
          "#yext-provider-cards-page-template > div:nth-child(2)",
          "#yext-provider-cards-page-template > div:nth-child(3)",
          "#yext-provider-cards-page-template > div:nth-child(4)"
        ],
        "https://www.beaconhealthsystem.org/low-dose-ct-scan/": [
          "#yext-provider-cards-page-template > div:nth-child(2)",
          "#yext-provider-cards-page-template > div:nth-child(3)",
          "#yext-provider-cards-page-template > div:nth-child(4)",
          "#yext-provider-cards-page-template > div:nth-of-type(5) > div > div:nth-of-type(2)"
        ],
        "https://www.beaconhealthsystem.org/pediatric-neurosurgery/": [
          "#yext-provider-cards-page-template > div.yext-provider-card"
        ]
      }
    },
    {
      "name": "location-cards",
      "instances": [
        "#yext-location-cards > div.scroller",
        "#yext-location-cards > div.rc-yext-locations"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/colonoscopy/": [
          "#yext-location-cards > div > div:nth-child(1)",
          "#yext-location-cards > div > div:nth-child(2)",
          "#yext-location-cards > div > div:nth-child(3)"
        ],
        "https://www.beaconhealthsystem.org/low-dose-ct-scan/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider",
          "#yext-location-cards > div > div:nth-child(1)",
          "#yext-location-cards > div > div:nth-child(3)"
        ],
        "https://www.beaconhealthsystem.org/pediatric-neurosurgery/": [
          "#yext-location-cards > div > div:nth-child(1)",
          "#yext-location-cards > div > div:nth-child(2)",
          "#yext-location-cards > div > div:nth-child(3)"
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
        "https://www.beaconhealthsystem.org/colonoscopy/": [
          "body > div.wrapper > div > div > div > div.section-beacon.inspiring-two-col-temp > div > div"
        ],
        "https://www.beaconhealthsystem.org/low-dose-ct-scan/": [
          "body > div.wrapper > div > div > div > div.section-beacon.inspiring-two-col-temp > div > div"
        ],
        "https://www.beaconhealthsystem.org/pediatric-neurosurgery/": [
          "body > div.wrapper > div > div > div > div.section-beacon.inspiring-two-col-temp > div > div"
        ]
      }
    },
    {
      "name": "cards-teaser",
      "instances": [
        "div.be-related-link-container",
        "#wpb-content-root ul.pills"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/colonoscopy/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/low-dose-ct-scan/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/pediatric-neurosurgery/": [
          "#wpb-content-root > div > div > div > div > div > div > div > ul.pills",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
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
      "id": "breadcrumbs",
      "name": "breadcrumbs",
      "selector": [
        "#breadcrumbs",
        "div.beacon_breadcrumbs"
      ],
      "style": null,
      "blocks": [
        "breadcrumbs"
      ],
      "defaultContent": []
    },
    {
      "id": "row-1",
      "name": "content row 1",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(1)"
      ],
      "style": null,
      "blocks": [
        "cards-provider",
        "location-cards",
        "article-list",
        "cards-teaser"
      ],
      "defaultContent": [
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(2) > div > h2",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(2) > div > p:nth-child(2)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(2) > div > p:nth-child(3)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(2) > div > div > h3",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(2) > div > div > p",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(2) > div > div > ul",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(2) > div > p:nth-child(6)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(2) > div > p:nth-child(7)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(2) > div > p:nth-child(8)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(2) > div > p:nth-child(9)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(3)",
        "#yext-provider-cards-page-template > h4",
        "#yext-service-cards > h4",
        "#yext-location-cards > h4",
        "body > div.wrapper > div > div > div > div.section-beacon.inspiring-two-col-temp > div > h3",
        "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-block-header",
        "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > h1",
        "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > p:nth-child(2)",
        "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > div > h3",
        "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > div > p:nth-child(2)",
        "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > div > ul",
        "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > div > p:nth-child(4)",
        "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > h3:nth-child(4)",
        "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > p:nth-child(5)",
        "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > h3:nth-child(6)",
        "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > p:nth-child(7)",
        "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > h3:nth-child(8)",
        "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > p:nth-child(9)",
        "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > ul",
        "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > p:nth-child(11)",
        "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > h3:nth-child(12)",
        "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > p:nth-child(13)",
        "#yext-location-cards > div.location-title",
        "#wpb-content-root > div > div > div > div > div > div > div > h1",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(3)",
        "#wpb-content-root > div > div > div > div > div > div > div > h2:nth-child(4)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(5)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(6)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(7)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(8)",
        "#brain-conditions",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(10)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(11)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(12)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(13)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(14)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(15)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(16)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(17)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(18)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(19)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(20)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(21)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(22)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(23)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(24)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(25)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(26)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(27)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(28)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(29)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(30)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(31)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(32)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(33)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(34)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(35)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(36)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(37)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(38)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(39)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(40)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(41)",
        "#congenital-disorders",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(43)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(44)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(45)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(46)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(47)",
        "#spinal-conditions",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(49)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(50)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(51)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(52)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(53)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(54)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(55)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(56)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(57)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(58)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(59)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(60)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(61)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(62)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(63)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(64)",
        "#trauma",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(66)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(67)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(68)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(69)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(70)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(71)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(72)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(73)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(74)",
        "#vascular-malformation",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(76)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(77)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(78)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(2) > div > p:nth-child(4)",
        "#appt-mayo-library-bdy-btn-bariatric-surgery",
        "#yext-results > div:nth-child(1)",
        "#yext-results > div:nth-child(2)",
        "#yext-results > div:nth-child(3)"
      ]
    },
    {
      "id": "row-2",
      "name": "content row 2",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(2)"
      ],
      "style": null,
      "blocks": [
        "cards-provider",
        "location-cards",
        "article-list",
        "cards-teaser"
      ],
      "defaultContent": []
    },
    {
      "id": "row-3",
      "name": "content row 3",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(3)"
      ],
      "style": null,
      "blocks": [
        "cards-provider",
        "location-cards",
        "article-list",
        "cards-teaser"
      ],
      "defaultContent": []
    },
    {
      "id": "row-4",
      "name": "content row 4",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(4)"
      ],
      "style": null,
      "blocks": [
        "cards-provider",
        "location-cards",
        "article-list",
        "cards-teaser"
      ],
      "defaultContent": []
    },
    {
      "id": "row-5",
      "name": "content row 5",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(5)"
      ],
      "style": null,
      "blocks": [
        "cards-provider",
        "location-cards",
        "article-list",
        "cards-teaser"
      ],
      "defaultContent": []
    },
    {
      "id": "row-6",
      "name": "content row 6",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(6)"
      ],
      "style": null,
      "blocks": [
        "cards-provider",
        "location-cards",
        "article-list",
        "cards-teaser"
      ],
      "defaultContent": []
    },
    {
      "id": "row-7",
      "name": "content row 7",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(7)"
      ],
      "style": null,
      "blocks": [
        "cards-provider",
        "location-cards",
        "article-list",
        "cards-teaser"
      ],
      "defaultContent": []
    },
    {
      "id": "row-8",
      "name": "content row 8",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(8)"
      ],
      "style": null,
      "blocks": [
        "cards-provider",
        "location-cards",
        "article-list",
        "cards-teaser"
      ],
      "defaultContent": []
    },
    {
      "id": "row-9",
      "name": "content row 9",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(9)"
      ],
      "style": null,
      "blocks": [
        "cards-provider",
        "location-cards",
        "article-list",
        "cards-teaser"
      ],
      "defaultContent": []
    },
    {
      "id": "row-10",
      "name": "content row 10",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(10)"
      ],
      "style": null,
      "blocks": [
        "cards-provider",
        "location-cards",
        "article-list",
        "cards-teaser"
      ],
      "defaultContent": []
    },
    {
      "id": "sidebar",
      "name": "right sidebar",
      "selector": [
        "div.two_columns > div.right-column"
      ],
      "style": "sidebar-right",
      "blocks": [
        "cards-provider",
        "location-cards"
      ],
      "defaultContent": []
    },
    {
      "id": "recent-news",
      "name": "recent news and stories",
      "selector": [
        "div.inspiring-stories-container"
      ],
      "style": "light-gray",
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
    "https://www.beaconhealthsystem.org/colonoscopy/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/low-dose-ct-scan/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/pediatric-neurosurgery/": [
      "div.geo-modal"
    ]
  }
};

const parsers = {
  'alert-banner': alertBannerParser,
  'breadcrumbs': breadcrumbsParser,
  'cards-provider': cardsProviderParser,
  'location-cards': locationCardsParser,
  'article-list': articleListParser,
  'cards-teaser': cardsTeaserParser,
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
