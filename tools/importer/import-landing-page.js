/* eslint-disable */
/* global WebImporter */

import alertBannerParser from './parsers/alert-banner.js';
import breadcrumbsParser from './parsers/breadcrumbs.js';
import heroBannerParser from './parsers/hero-banner.js';
import columnsMediaParser from './parsers/columns-media.js';
import embedFormParser from './parsers/embed-form.js';
import articleListParser from './parsers/article-list.js';
import cardsTeaserParser from './parsers/cards-teaser.js';
import cardsProviderParser from './parsers/cards-provider.js';
import columnsFeatureParser from './parsers/columns-feature.js';
import accordionFaqParser from './parsers/accordion-faq.js';
import locationCardsParser from './parsers/location-cards.js';
import columnsCalloutParser from './parsers/columns-callout.js';
import beaconButtonsTransformer from './transformers/beacon-buttons.js';
import beaconCleanupTransformer from './transformers/beacon-cleanup.js';
import beaconEventsTransformer from './transformers/beacon-events.js';
import beaconLinksTransformer from './transformers/beacon-links.js';
import beaconNewsTransformer from './transformers/beacon-news.js';
import beaconSectionsTransformer from './transformers/beacon-sections.js';
import beaconWiringTransformer from './transformers/beacon-wiring.js';
import { limitPath } from './links/rewrite.js';

const PAGE_TEMPLATE = {
  "name": "landing-page",
  "urls": [
    "https://www.beaconhealthsystem.org/angie/",
    "https://www.beaconhealthsystem.org/bone-and-joint-care/",
    "https://www.beaconhealthsystem.org/brad/",
    "https://www.beaconhealthsystem.org/bright-future/",
    "https://www.beaconhealthsystem.org/cancer-care/",
    "https://www.beaconhealthsystem.org/cheryl/",
    "https://www.beaconhealthsystem.org/ernest/",
    "https://www.beaconhealthsystem.org/gerald/",
    "https://www.beaconhealthsystem.org/greyson/",
    "https://www.beaconhealthsystem.org/inspire/",
    "https://www.beaconhealthsystem.org/madelynn/",
    "https://www.beaconhealthsystem.org/paolo/",
    "https://www.beaconhealthsystem.org/phil/",
    "https://www.beaconhealthsystem.org/residency-healing-with-more-than-medicine/",
    "https://www.beaconhealthsystem.org/rudy/",
    "https://www.beaconhealthsystem.org/tiffany/",
    "https://www.beaconhealthsystem.org/trevor/",
    "https://www.beaconhealthsystem.org/vanessa/"
  ],
  "description": "Inner landing page opening with a text-on-photo hero, followed by feature sections, card rows and news teasers",
  "blocks": [
    {
      "name": "alert-banner",
      "instances": [
        "section.header-notice"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/angie/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/bone-and-joint-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/brad/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/bright-future/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/cancer-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/cheryl/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/ernest/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/gerald/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/greyson/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/inspire/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/madelynn/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/paolo/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/phil/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/residency-healing-with-more-than-medicine/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/rudy/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/tiffany/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/trevor/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/vanessa/": [
          "body > div.wrapper > div > section"
        ]
      }
    },
    {
      "name": "breadcrumbs",
      "instances": [
        "#breadcrumbs",
        "div.beacon_breadcrumbs",
        "div.breadcrumb-bkgd"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/angie/": [
          "#breadcrumbs",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
        ],
        "https://www.beaconhealthsystem.org/bone-and-joint-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/brad/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/bright-future/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/cancer-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/cheryl/": [
          "#breadcrumbs",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
        ],
        "https://www.beaconhealthsystem.org/ernest/": [
          "#breadcrumbs",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
        ],
        "https://www.beaconhealthsystem.org/gerald/": [
          "#breadcrumbs",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
        ],
        "https://www.beaconhealthsystem.org/greyson/": [
          "#breadcrumbs",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
        ],
        "https://www.beaconhealthsystem.org/inspire/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/madelynn/": [
          "#breadcrumbs",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
        ],
        "https://www.beaconhealthsystem.org/paolo/": [
          "#breadcrumbs",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
        ],
        "https://www.beaconhealthsystem.org/phil/": [
          "#breadcrumbs",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
        ],
        "https://www.beaconhealthsystem.org/residency-healing-with-more-than-medicine/": [
          "#breadcrumbs",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
        ],
        "https://www.beaconhealthsystem.org/rudy/": [
          "#breadcrumbs",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
        ],
        "https://www.beaconhealthsystem.org/tiffany/": [
          "#breadcrumbs",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
        ],
        "https://www.beaconhealthsystem.org/trevor/": [
          "#breadcrumbs",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
        ],
        "https://www.beaconhealthsystem.org/vanessa/": [
          "#breadcrumbs",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.breadcrumb-bkgd"
        ]
      }
    },
    {
      "name": "hero-banner",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/angie/": [
          "#inspire-angie-hdr"
        ],
        "https://www.beaconhealthsystem.org/bone-and-joint-care/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-hero.vc_custom_1778598656583"
        ],
        "https://www.beaconhealthsystem.org/brad/": [
          "#wpb-content-root > div:nth-child(1)"
        ],
        "https://www.beaconhealthsystem.org/bright-future/": [
          "#wpb-content-root > div:nth-child(1)"
        ],
        "https://www.beaconhealthsystem.org/cancer-care/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-hero.vc_custom_1790621046638.video_section"
        ],
        "https://www.beaconhealthsystem.org/cheryl/": [
          "#inspire-cheryl-hdr"
        ],
        "https://www.beaconhealthsystem.org/ernest/": [
          "#inspire-brad-hdr"
        ],
        "https://www.beaconhealthsystem.org/gerald/": [
          "#inspire-cheryl-hdr"
        ],
        "https://www.beaconhealthsystem.org/greyson/": [
          "#inspire-greyson-hdr"
        ],
        "https://www.beaconhealthsystem.org/inspire/": [
          "#wpb-content-root > div:nth-child(1)"
        ],
        "https://www.beaconhealthsystem.org/madelynn/": [
          "#inspire-brad-hdr"
        ],
        "https://www.beaconhealthsystem.org/paolo/": [
          "#inspire-cheryl-hdr"
        ],
        "https://www.beaconhealthsystem.org/phil/": [
          "#inspire-cheryl-hdr"
        ],
        "https://www.beaconhealthsystem.org/residency-healing-with-more-than-medicine/": [
          "#inspire-fmr-hdr"
        ],
        "https://www.beaconhealthsystem.org/rudy/": [
          "#inspire-rudy-hdr"
        ],
        "https://www.beaconhealthsystem.org/tiffany/": [
          "#inspire-tiffany-hdr"
        ],
        "https://www.beaconhealthsystem.org/trevor/": [
          "#inspire-trevor-hdr"
        ],
        "https://www.beaconhealthsystem.org/vanessa/": [
          "#inspire-rudy-hdr"
        ]
      }
    },
    {
      "name": "columns-media",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/angie/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1601653331645",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1601658404642"
        ],
        "https://www.beaconhealthsystem.org/bone-and-joint-care/": [
          "#ortho-docs",
          "#wpb-content-root > div:nth-child(5)"
        ],
        "https://www.beaconhealthsystem.org/brad/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1582715246685"
        ],
        "https://www.beaconhealthsystem.org/bright-future/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.heading-orange",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue > div > div > div > div > div:nth-child(1)"
        ],
        "https://www.beaconhealthsystem.org/cancer-care/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange"
        ],
        "https://www.beaconhealthsystem.org/cheryl/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1582715246685"
        ],
        "https://www.beaconhealthsystem.org/ernest/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1582715246685"
        ],
        "https://www.beaconhealthsystem.org/gerald/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1607629736853",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1607630560310"
        ],
        "https://www.beaconhealthsystem.org/greyson/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569874514903"
        ],
        "https://www.beaconhealthsystem.org/madelynn/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745",
          "#wpb-content-root > div:nth-child(4)",
          "#wpb-content-root > div:nth-child(5)"
        ],
        "https://www.beaconhealthsystem.org/paolo/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1582715246685"
        ],
        "https://www.beaconhealthsystem.org/phil/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1582715246685"
        ],
        "https://www.beaconhealthsystem.org/residency-healing-with-more-than-medicine/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569874514903",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1582312922647"
        ],
        "https://www.beaconhealthsystem.org/rudy/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569874514903"
        ],
        "https://www.beaconhealthsystem.org/tiffany/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1582715246685"
        ],
        "https://www.beaconhealthsystem.org/trevor/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1582715246685"
        ],
        "https://www.beaconhealthsystem.org/vanessa/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1599226544517"
        ]
      }
    },
    {
      "name": "embed-form",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/angie/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
        ],
        "https://www.beaconhealthsystem.org/brad/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
        ],
        "https://www.beaconhealthsystem.org/cheryl/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
        ],
        "https://www.beaconhealthsystem.org/ernest/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
        ],
        "https://www.beaconhealthsystem.org/gerald/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
        ],
        "https://www.beaconhealthsystem.org/greyson/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569933258346"
        ],
        "https://www.beaconhealthsystem.org/madelynn/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
        ],
        "https://www.beaconhealthsystem.org/paolo/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
        ],
        "https://www.beaconhealthsystem.org/phil/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
        ],
        "https://www.beaconhealthsystem.org/residency-healing-with-more-than-medicine/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
        ],
        "https://www.beaconhealthsystem.org/rudy/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
        ],
        "https://www.beaconhealthsystem.org/tiffany/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
        ],
        "https://www.beaconhealthsystem.org/trevor/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
        ],
        "https://www.beaconhealthsystem.org/vanessa/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1580395249450"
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
        "https://www.beaconhealthsystem.org/angie/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/bone-and-joint-care/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/brad/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/bright-future/": [
          "#news-section > div > div > div > div > div > div > div > div > div > div.latest_post_holder.boxes.three_columns.one_row"
        ],
        "https://www.beaconhealthsystem.org/cancer-care/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/cheryl/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/ernest/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/gerald/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/greyson/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/inspire/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/madelynn/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/paolo/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/phil/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/residency-healing-with-more-than-medicine/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/rudy/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/tiffany/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/trevor/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/vanessa/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ]
      }
    },
    {
      "name": "cards-teaser",
      "instances": [
        "div.be-related-link-container"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/angie/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/bone-and-joint-care/": [
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > div > div > div > div > div > div > div.beacon-grid",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1619203750307 > div > div > div > div > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/brad/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/bright-future/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/cancer-care/": [
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "#wpb-content-root > div:nth-child(8) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div > div",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/cheryl/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/ernest/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/gerald/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/greyson/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/inspire/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1622570080845 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.inspire-blog-area > div > div:nth-child(1)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1622570080845 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.inspire-blog-area > div > div:nth-child(2)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1622570080845 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.inspire-blog-area > div > div:nth-child(3)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1622570080845 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.inspire-blog-area > div > div:nth-child(4)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1622570080845 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.inspire-blog-area > div > div:nth-child(5)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1622570080845 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.inspire-blog-area > div > div:nth-child(6)",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/madelynn/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/paolo/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/phil/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/residency-healing-with-more-than-medicine/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/rudy/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/tiffany/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/trevor/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/vanessa/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ]
      }
    },
    {
      "name": "cards-provider",
      "instances": [
        "#yext-provider-cards > div.providers-slider"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/bone-and-joint-care/": [
          "#yext-provider-cards > div.providers-title",
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/cancer-care/": [
          "#yext-provider-cards > div.providers-title",
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ]
      }
    },
    {
      "name": "columns-feature",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/bright-future/": [
          "#wpb-content-root > div:nth-child(5)"
        ]
      }
    },
    {
      "name": "accordion-faq",
      "instances": [
        "#yext-faq > div > div.yext-question-container",
        "div.q_accordion_holder"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/bright-future/": [
          "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(1)",
          "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(2)",
          "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(3)",
          "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(4)",
          "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(5)",
          "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(6)",
          "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(7)",
          "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(8)",
          "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(9)",
          "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(10)",
          "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(11)",
          "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(12)"
        ]
      }
    },
    {
      "name": "location-cards",
      "instances": [
        "#yext-location-cards > div.scroller"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/cancer-care/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ]
      }
    },
    {
      "name": "columns-callout",
      "instances": [
        "#inspire-row-4col"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/inspire/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1570544460008 > div > div > div > div > div > div > div"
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
        "hero-banner",
        "article-list",
        "embed-form",
        "cards-teaser",
        "columns-media",
        "cards-provider",
        "columns-feature",
        "accordion-faq",
        "location-cards",
        "columns-callout"
      ],
      "defaultContent": [
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div.inspire-hdr-floatbox",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > h4",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > p:nth-child(2)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > p:nth-child(3)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > p:nth-child(4)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > p:nth-child(5)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > p:nth-child(6)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > p:nth-child(7)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_single_image.wpb_content_element.vc_align_center.vc_custom_1593030699817",
        "#trevor-story > h4:nth-child(1)",
        "#trevor-story > p:nth-child(2)",
        "#trevor-story > p:nth-child(3)",
        "#trevor-story > p:nth-child(4)",
        "#trevor-story > p:nth-child(5)",
        "#trevor-story > p:nth-child(6)",
        "#trevor-story > p:nth-child(7)",
        "#trevor-story > h4:nth-child(10)",
        "#trevor-story > p:nth-child(11)",
        "#trevor-story > p:nth-child(12)",
        "#trevor-story > p:nth-child(13)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1574875413505",
        "body > div.wrapper > div > div > div > div.inspiring-stories-container > h3",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > div > div > div > div > div > div > div.beacon-header > h2",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > div > div > div > div > div > div > div.beacon-header > p",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1619203750307 > div > div > div > div > div:nth-child(1) > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1619203750307 > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.vc_custom_1589248753512",
        "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-block-header",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > h3.p1",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > h3:nth-child(2)",
        "#trevor-story > h4:nth-child(6)",
        "#trevor-story > p:nth-child(8)",
        "#trevor-story > p:nth-child(9)",
        "#wpb-content-root > div:nth-child(2)",
        "#news-section > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#faq-section > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#yext-location-cards > div.location-title",
        "#wpb-content-root > div:nth-child(8) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_single_image.wpb_content_element.vc_align_center.vc_custom_1582717318032",
        "#cheryl-story > p:nth-child(1)",
        "#cheryl-story > p:nth-child(2)",
        "#cheryl-story > p:nth-child(4)",
        "#cheryl-story > div:nth-child(5)",
        "#cheryl-story > h4:nth-child(7)",
        "#cheryl-story > p:nth-child(8)",
        "#cheryl-story > p:nth-child(9)",
        "#cheryl-story > p:nth-child(10)",
        "#cheryl-story > h4:nth-child(11)",
        "#cheryl-story > p:nth-child(12)",
        "#cheryl-story > p:nth-child(13)",
        "#cheryl-story > p:nth-child(14)",
        "#cheryl-story > p:nth-child(16)",
        "#cheryl-story > p:nth-child(17)",
        "#cheryl-story > h4:nth-child(18)",
        "#cheryl-story > p:nth-child(19)",
        "#cheryl-story > p:nth-child(20)",
        "#cheryl-story > p:nth-child(21)",
        "#cheryl-about-floatbox > h3",
        "#cheryl-about-floatbox > p",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_single_image.wpb_content_element.vc_align_center.vc_custom_1605294845551",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > h4:nth-child(1)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > p:nth-child(2)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > p:nth-child(3)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > h4:nth-child(5)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > p:nth-child(7)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > h4:nth-child(9)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > p:nth-child(10)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > p:nth-child(11)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > p:nth-child(12)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > h4:nth-child(13)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > p:nth-child(14)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > p:nth-child(15)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > p:nth-child(16)",
        "#cheryl-story > h4:nth-child(1)",
        "#cheryl-story > p:nth-child(3)",
        "#cheryl-story > p:nth-child(5)",
        "#cheryl-story > h4:nth-child(6)",
        "#cheryl-story > p:nth-child(7)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_single_image.wpb_content_element.vc_align_center.vc_custom_1570644362951",
        "#greyson-story > h2",
        "#greyson-story > p:nth-child(2)",
        "#greyson-story > p:nth-child(3)",
        "#greyson-story > p:nth-child(4)",
        "#greyson-story > h4:nth-child(5)",
        "#greyson-story > p:nth-child(6)",
        "#greyson-story > p:nth-child(7)",
        "#greyson-story > p:nth-child(8)",
        "#greyson-story > p:nth-child(10)",
        "#greyson-story > p:nth-child(11)",
        "#greyson-story > p:nth-child(12)",
        "#greyson-story > p:nth-child(13)",
        "#greyson-story > p:nth-child(14)",
        "#greyson-story > p:nth-child(15)",
        "#greyson-story > p:nth-child(16)",
        "#greyson-story > p:nth-child(17)",
        "#greyson-story > h4:nth-child(18)",
        "#attachment_37886",
        "#greyson-story > p:nth-child(20)",
        "#greyson-story > p:nth-child(21)",
        "#greyson-story > p:nth-child(22)",
        "#greyson-story > p:nth-child(23)",
        "#greyson-story > p:nth-child(24)",
        "#greyson-story > p:nth-child(26)",
        "#greyson-story > p:nth-child(27)",
        "#greyson-story > p:nth-child(28)",
        "#greyson-story > p:nth-child(29)",
        "#greyson-story > p:nth-child(30)",
        "#greyson-story > p:nth-child(31)",
        "#greyson-story > h4:nth-child(32)",
        "#greyson-story > p:nth-child(33)",
        "#greyson-story > p:nth-child(34)",
        "#greyson-story > p:nth-child(35)",
        "#greyson-story > p:nth-child(37)",
        "#greyson-story > p:nth-child(38)",
        "#greyson-story > p:nth-child(39)",
        "#greyson-story > p:nth-child(40)",
        "#bdy-img-childrenshospital > img",
        "#bdy-img-childrenshospital > h3",
        "#bdy-img-childrenshospital > p",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1575311847538",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1622570080845 > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1570544460008 > div > div > div > div > div > div > h2",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1593033353701",
        "#cheryl-story > p:nth-child(11)",
        "#cheryl-story > h4:nth-child(13)",
        "#attachment_39685",
        "#fmr-story > p:nth-child(2)",
        "#fmr-story > h2",
        "#fmr-story > p:nth-child(4)",
        "#fmr-story > p:nth-child(5)",
        "#fmr-story > p:nth-child(6)",
        "#fmr-story > p:nth-child(7)",
        "#fmr-story > p:nth-child(8)",
        "#fmr-story > p:nth-child(9)",
        "#fmr-story > p:nth-child(10)",
        "#fmr-story > p:nth-child(11)",
        "#fmr-story > p:nth-child(12)",
        "#fmr-story > p:nth-child(13)",
        "#fmr-story > h4:nth-child(14)",
        "#attachment_38201",
        "#fmr-story > p:nth-child(16)",
        "#fmr-story > p:nth-child(17)",
        "#fmr-story > p:nth-child(19)",
        "#fmr-story > p:nth-child(20)",
        "#fmr-story > p:nth-child(21)",
        "#fmr-story > p:nth-child(22)",
        "#fmr-story > h4:nth-child(23)",
        "#fmr-story > p:nth-child(24)",
        "#fmr-story > p:nth-child(25)",
        "#fmr-story > p:nth-child(27)",
        "#fmr-story > p:nth-child(28)",
        "#fmr-story > p:nth-child(29)",
        "#fmr-story > p:nth-child(30)",
        "#fmr-story > p:nth-child(31)",
        "#fmr-about-floatbox > h3",
        "#fmr-about-floatbox > p:nth-child(2)",
        "#fmr-about-floatbox > p:nth-child(3)",
        "#fmr-about-floatbox > p:nth-child(4)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_single_image.wpb_content_element.vc_align_center.vc_custom_1575311578266",
        "#rudy-story > h2",
        "#rudy-story > p:nth-child(2)",
        "#rudy-story > p:nth-child(3)",
        "#rudy-story > p:nth-child(4)",
        "#rudy-story > p:nth-child(5)",
        "#rudy-story > p:nth-child(6)",
        "#rudy-story > p:nth-child(7)",
        "#rudy-story > p:nth-child(8)",
        "#rudy-story > h4:nth-child(9)",
        "#rudy-story > p:nth-child(10)",
        "#rudy-story > p:nth-child(11)",
        "#rudy-story > p:nth-child(12)",
        "#rudy-story > p:nth-child(13)",
        "#rudy-story > p:nth-child(14)",
        "#rudy-story > p:nth-child(15)",
        "#rudy-story > p:nth-child(17)",
        "#rudy-story > p:nth-child(18)",
        "#rudy-story > p:nth-child(19)",
        "#rudy-story > p:nth-child(20)",
        "#rudy-story > p:nth-child(22)",
        "#rudy-story > h4:nth-child(23)",
        "#rudy-story > p:nth-child(24)",
        "#rudy-story > p:nth-child(25)",
        "#rudy-story > p:nth-child(26)",
        "#rudy-story > p:nth-child(27)",
        "#rudy-story > p:nth-child(28)",
        "#rudy-story > h4:nth-child(30)",
        "#rudy-story > p:nth-child(31)",
        "#rudy-story > p:nth-child(32)",
        "#rudy-story > p:nth-child(33)",
        "#rudy-story > p:nth-child(34)",
        "#rudy-story > p:nth-child(35)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > h3",
        "#trevor-story > h4:nth-child(12)",
        "#trevor-story > p:nth-child(14)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > p.p1",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_single_image.wpb_content_element.vc_align_center.vc_custom_1587651249212",
        "#rudy-story > h4:nth-child(16)",
        "#rudy-story > p:nth-child(21)",
        "#rudy-story > p:nth-child(23)",
        "#rudy-story > div:nth-child(24) > h4",
        "#rudy-story > div:nth-child(24) > p:nth-child(2)",
        "#rudy-story > div:nth-child(24) > p:nth-child(3)",
        "#rudy-story > div:nth-child(24) > p:nth-child(5)",
        "#rudy-story > div:nth-child(24) > p:nth-child(6)",
        "#rudy-story > div:nth-child(24) > p:nth-child(7)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1569872161745 > div > div > div > div > div > div > blockquote",
        "#trevor-story > blockquote:nth-child(8)",
        "#trevor-story > blockquote:nth-child(16)",
        "#trevor-story > blockquote",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.no-margin",
        "#cheryl-story > div:nth-child(3)",
        "#cheryl-story > div:nth-child(6)",
        "#cheryl-story > div:nth-child(15)",
        "#cheryl-about-floatbox > div",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > div:nth-child(4)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > div:nth-child(8)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1605290402377 > div > blockquote",
        "#cheryl-story > div",
        "#greyson-story > div:nth-child(9)",
        "#greyson-story > div:nth-child(25)",
        "#greyson-story > div:nth-child(36)",
        "#greyson-about-floatbox > div",
        "#cheryl-story > div:nth-child(9)",
        "#cheryl-story > blockquote:nth-child(10)",
        "#cheryl-story > blockquote:nth-child(15)",
        "#fmr-story > div:nth-child(18)",
        "#fmr-story > div:nth-child(26)",
        "#fmr-about-floatbox > div",
        "#rudy-story > div:nth-child(16)",
        "#rudy-story > div:nth-child(29)",
        "#trevor-story > blockquote:nth-child(10)",
        "#trevor-story > blockquote:nth-child(15)",
        "#trevor-story > div:nth-child(3)",
        "#trevor-story > div:nth-child(9)",
        "#rudy-story > div:nth-child(6)",
        "#rudy-story > div:nth-child(18)",
        "#rudy-story > div:nth-child(24) > div"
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
        "hero-banner",
        "article-list",
        "embed-form",
        "cards-teaser",
        "columns-media",
        "cards-provider",
        "columns-feature",
        "accordion-faq",
        "location-cards",
        "columns-callout"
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
        "hero-banner",
        "article-list",
        "embed-form",
        "cards-teaser",
        "columns-media",
        "cards-provider",
        "columns-feature",
        "accordion-faq",
        "location-cards",
        "columns-callout"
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
        "hero-banner",
        "article-list",
        "embed-form",
        "cards-teaser",
        "columns-media",
        "cards-provider",
        "columns-feature",
        "accordion-faq",
        "location-cards",
        "columns-callout"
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
        "hero-banner",
        "article-list",
        "embed-form",
        "cards-teaser",
        "columns-media",
        "cards-provider",
        "columns-feature",
        "accordion-faq",
        "location-cards",
        "columns-callout"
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
        "hero-banner",
        "article-list",
        "embed-form",
        "cards-teaser",
        "columns-media",
        "cards-provider",
        "columns-feature",
        "accordion-faq",
        "location-cards",
        "columns-callout"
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
        "hero-banner",
        "article-list",
        "embed-form",
        "cards-teaser",
        "columns-media",
        "cards-provider",
        "columns-feature",
        "accordion-faq",
        "location-cards",
        "columns-callout"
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
        "hero-banner",
        "article-list",
        "embed-form",
        "cards-teaser",
        "columns-media",
        "cards-provider",
        "columns-feature",
        "accordion-faq",
        "location-cards",
        "columns-callout"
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
        "hero-banner",
        "article-list",
        "embed-form",
        "cards-teaser",
        "columns-media",
        "cards-provider",
        "columns-feature",
        "accordion-faq",
        "location-cards",
        "columns-callout"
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
        "hero-banner",
        "article-list",
        "embed-form",
        "cards-teaser",
        "columns-media",
        "cards-provider",
        "columns-feature",
        "accordion-faq",
        "location-cards",
        "columns-callout"
      ],
      "defaultContent": []
    },
    {
      "id": "row-11",
      "name": "content row 11",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(11)"
      ],
      "style": null,
      "blocks": [
        "hero-banner",
        "article-list",
        "embed-form",
        "cards-teaser",
        "columns-media",
        "cards-provider",
        "columns-feature",
        "accordion-faq",
        "location-cards",
        "columns-callout"
      ],
      "defaultContent": []
    },
    {
      "id": "row-12",
      "name": "content row 12",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(12)"
      ],
      "style": null,
      "blocks": [
        "hero-banner",
        "article-list",
        "embed-form",
        "cards-teaser",
        "columns-media",
        "cards-provider",
        "columns-feature",
        "accordion-faq",
        "location-cards",
        "columns-callout"
      ],
      "defaultContent": []
    },
    {
      "id": "row-13",
      "name": "content row 13",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(13)"
      ],
      "style": null,
      "blocks": [
        "hero-banner",
        "article-list",
        "embed-form",
        "cards-teaser",
        "columns-media",
        "cards-provider",
        "columns-feature",
        "accordion-faq",
        "location-cards",
        "columns-callout"
      ],
      "defaultContent": []
    },
    {
      "id": "row-14",
      "name": "content row 14",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(14)"
      ],
      "style": null,
      "blocks": [
        "hero-banner",
        "article-list",
        "embed-form",
        "cards-teaser",
        "columns-media",
        "cards-provider",
        "columns-feature",
        "accordion-faq",
        "location-cards",
        "columns-callout"
      ],
      "defaultContent": []
    },
    {
      "id": "row-15",
      "name": "content row 15",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(15)"
      ],
      "style": null,
      "blocks": [
        "hero-banner",
        "article-list",
        "embed-form",
        "cards-teaser",
        "columns-media",
        "cards-provider",
        "columns-feature",
        "accordion-faq",
        "location-cards",
        "columns-callout"
      ],
      "defaultContent": []
    },
    {
      "id": "row-16",
      "name": "content row 16",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(16)"
      ],
      "style": null,
      "blocks": [
        "hero-banner",
        "article-list",
        "embed-form",
        "cards-teaser",
        "columns-media",
        "cards-provider",
        "columns-feature",
        "accordion-faq",
        "location-cards",
        "columns-callout"
      ],
      "defaultContent": []
    },
    {
      "id": "row-17",
      "name": "content row 17",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(17)"
      ],
      "style": null,
      "blocks": [
        "hero-banner",
        "article-list",
        "embed-form",
        "cards-teaser",
        "columns-media",
        "cards-provider",
        "columns-feature",
        "accordion-faq",
        "location-cards",
        "columns-callout"
      ],
      "defaultContent": []
    },
    {
      "id": "row-18",
      "name": "content row 18",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(18)"
      ],
      "style": null,
      "blocks": [
        "hero-banner",
        "article-list",
        "embed-form",
        "cards-teaser",
        "columns-media",
        "cards-provider",
        "columns-feature",
        "accordion-faq",
        "location-cards",
        "columns-callout"
      ],
      "defaultContent": []
    },
    {
      "id": "row-19",
      "name": "content row 19",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(19)"
      ],
      "style": null,
      "blocks": [
        "hero-banner",
        "article-list",
        "embed-form",
        "cards-teaser",
        "columns-media",
        "cards-provider",
        "columns-feature",
        "accordion-faq",
        "location-cards",
        "columns-callout"
      ],
      "defaultContent": []
    },
    {
      "id": "row-20",
      "name": "content row 20",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(20)"
      ],
      "style": null,
      "blocks": [
        "hero-banner",
        "article-list",
        "embed-form",
        "cards-teaser",
        "columns-media",
        "cards-provider",
        "columns-feature",
        "accordion-faq",
        "location-cards",
        "columns-callout"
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
    "https://www.beaconhealthsystem.org/angie/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/bone-and-joint-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/brad/": [
      "div.wp-video-popup-wrapper",
      "#hero-ribbon-playfullvideo",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/bright-future/": [
      "div.geo-modal",
      "div.inspiring-stories-container"
    ],
    "https://www.beaconhealthsystem.org/cancer-care/": [
      "div.geo-modal",
      "div.video-overlay"
    ],
    "https://www.beaconhealthsystem.org/cheryl/": [
      "div.wp-video-popup-wrapper",
      "#hero-ribbon-playfullvideo",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/ernest/": [
      "div.wp-video-popup-wrapper",
      "#hero-ribbon-playfullvideo",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/gerald/": [
      "div.wp-video-popup-wrapper",
      "#hero-ribbon-playfullvideo",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/greyson/": [
      "div.wp-video-popup-wrapper",
      "#hero-ribbon-playfullvideo",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/inspire/": [
      "div.wp-video-popup-wrapper",
      "#hero-ribbon-playtvspot",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/madelynn/": [
      "div.wp-video-popup-wrapper",
      "#hero-ribbon-playfullvideo",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/paolo/": [
      "div.wp-video-popup-wrapper",
      "#hero-ribbon-playfullvideo",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/phil/": [
      "div.wp-video-popup-wrapper",
      "#hero-ribbon-playfullvideo",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/residency-healing-with-more-than-medicine/": [
      "div.wp-video-popup-wrapper",
      "#hero-ribbon-playfullvideo",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/rudy/": [
      "div.wp-video-popup-wrapper",
      "#hero-ribbon-playfullvideo",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/tiffany/": [
      "div.wp-video-popup-wrapper",
      "#hero-ribbon-playfullvideo",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/trevor/": [
      "div.wp-video-popup-wrapper",
      "#hero-ribbon-playfullvideo",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/vanessa/": [
      "div.wp-video-popup-wrapper",
      "#hero-ribbon-playfullvideo",
      "div.geo-modal"
    ]
  }
};

const parsers = {
  'alert-banner': alertBannerParser,
  'breadcrumbs': breadcrumbsParser,
  'hero-banner': heroBannerParser,
  'columns-media': columnsMediaParser,
  'embed-form': embedFormParser,
  'article-list': articleListParser,
  'cards-teaser': cardsTeaserParser,
  'cards-provider': cardsProviderParser,
  'columns-feature': columnsFeatureParser,
  'accordion-faq': accordionFaqParser,
  'location-cards': locationCardsParser,
  'columns-callout': columnsCalloutParser,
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
