/* eslint-disable */
/* global WebImporter */

import articleListParser from './parsers/article-list.js';
import heroBannerParser from './parsers/hero-banner.js';
import columnsMediaParser from './parsers/columns-media.js';
import alertBannerParser from './parsers/alert-banner.js';
import breadcrumbsParser from './parsers/breadcrumbs.js';
import cardsTeaserParser from './parsers/cards-teaser.js';
import cardsProviderParser from './parsers/cards-provider.js';
import embedVideoParser from './parsers/embed-video.js';
import locationCardsParser from './parsers/location-cards.js';
import accordionFaqParser from './parsers/accordion-faq.js';
import eventListParser from './parsers/event-list.js';
import columnsCalloutParser from './parsers/columns-callout.js';
import embedFormParser from './parsers/embed-form.js';
import libraryIndexParser from './parsers/library-index.js';
import eventDetailsParser from './parsers/event-details.js';
import beaconButtonsTransformer from './transformers/beacon-buttons.js';
import beaconCleanupTransformer from './transformers/beacon-cleanup.js';
import beaconEventsTransformer from './transformers/beacon-events.js';
import beaconLinksTransformer from './transformers/beacon-links.js';
import beaconNewsTransformer from './transformers/beacon-news.js';
import beaconSectionsTransformer from './transformers/beacon-sections.js';
import beaconWiringTransformer from './transformers/beacon-wiring.js';
import { limitPath } from './links/rewrite.js';

const PAGE_TEMPLATE = {
  "name": "card-grid-page",
  "urls": [
    "https://www.beaconhealthsystem.org/2018-annual-report/",
    "https://www.beaconhealthsystem.org/bariatric-surgery-services/",
    "https://www.beaconhealthsystem.org/beacon-food-relief-collaborative/",
    "https://www.beaconhealthsystem.org/beacon-urology-care/",
    "https://www.beaconhealthsystem.org/breast-cancer/",
    "https://www.beaconhealthsystem.org/complete-cancer-care/",
    "https://www.beaconhealthsystem.org/complete-heart-care/",
    "https://www.beaconhealthsystem.org/finess/",
    "https://www.beaconhealthsystem.org/heart-education-and-resources/",
    "https://www.beaconhealthsystem.org/heart-vascular-stroke-care/",
    "https://www.beaconhealthsystem.org/ian/",
    "https://www.beaconhealthsystem.org/infusion-therapy/",
    "https://www.beaconhealthsystem.org/laboratory-services/",
    "https://www.beaconhealthsystem.org/laurie/",
    "https://www.beaconhealthsystem.org/library/",
    "https://www.beaconhealthsystem.org/mammography/",
    "https://www.beaconhealthsystem.org/martin/",
    "https://www.beaconhealthsystem.org/neurological-care-team/",
    "https://www.beaconhealthsystem.org/neurological-care/",
    "https://www.beaconhealthsystem.org/neurology/",
    "https://www.beaconhealthsystem.org/news/",
    "https://www.beaconhealthsystem.org/nutritional-counseling/",
    "https://www.beaconhealthsystem.org/partner-of-notre-dame-athletics/",
    "https://www.beaconhealthsystem.org/ready-to-serve/",
    "https://www.beaconhealthsystem.org/rehabilitation-care-team/",
    "https://www.beaconhealthsystem.org/rehabilitation-services/",
    "https://www.beaconhealthsystem.org/safety-quality/",
    "https://www.beaconhealthsystem.org/services/family-medicine/",
    "https://www.beaconhealthsystem.org/services/medical/is-it-the-flu-a-cold-rsv-or-covid/",
    "https://www.beaconhealthsystem.org/spine-back-pain-treatments/",
    "https://www.beaconhealthsystem.org/stroke-education-and-resources-2/",
    "https://www.beaconhealthsystem.org/transforming-community-health/",
    "https://www.beaconhealthsystem.org/tree-of-love-mammogram-financial-assistance-program/",
    "https://www.beaconhealthsystem.org/vascular-care/",
    "https://www.beaconhealthsystem.org/womens-health/"
  ],
  "description": "Full-width page that opens with a row of repeated cards, followed by mixed content sections",
  "blocks": [
    {
      "name": "article-list",
      "instances": [
        "div.inspiring-stories-container > div",
        "div.latest_post_holder",
        "div.qode-blog-carousel-titled > div.qode-bct-posts-holder"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/2018-annual-report/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1554050238981",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1554086699149 > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.vc_custom_1553889596109",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1554086637716",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.spotlight-row.vc_custom_1553878885243 > div > div > div > div > div.latest_post_holder.boxes.three_columns.two_rows",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1554086451326"
        ],
        "https://www.beaconhealthsystem.org/bariatric-surgery-services/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/beacon-food-relief-collaborative/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/beacon-urology-care/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/breast-cancer/": [
          "#wpb-content-root > div:nth-child(5)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.section-beacon-light-gray > div > div > div > div > div:nth-child(1)",
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/complete-cancer-care/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/complete-heart-care/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/finess/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/heart-education-and-resources/": [
          "#wpb-content-root > div:nth-child(1)",
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/heart-vascular-stroke-care/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/ian/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/infusion-therapy/": [
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(2)",
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/laboratory-services/": [
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(2)",
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/laurie/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/mammography/": [
          "#wpb-content-root > div:nth-child(4)",
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/martin/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/neurological-care-team/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.section-beacon-light-gray",
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/neurological-care/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/neurology/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.section-beacon-light-gray",
          "#wpb-content-root > div:nth-child(2)",
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/news/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1609538689436",
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/nutritional-counseling/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/partner-of-notre-dame-athletics/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.light-gray-section > div > div > div > div > div > div > div > div > div > div.qode-advanced-image-gallery.qode-aig-carousel-type.qode-small-space > div > div.owl-stage-outer",
          "#wpb-content-root > div:nth-child(7)",
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/ready-to-serve/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/rehabilitation-care-team/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/rehabilitation-services/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/safety-quality/": [
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(7)",
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/services/family-medicine/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/services/medical/is-it-the-flu-a-cold-rsv-or-covid/": [
          "#wpb-content-root > div:nth-child(4)",
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/spine-back-pain-treatments/": [
          "#wpb-content-root > div:nth-child(1)",
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/stroke-education-and-resources-2/": [
          "#wpb-content-root > div:nth-child(1)",
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/transforming-community-health/": [
          "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > div > div > div.qode-blog-carousel-titled > div.qode-bct-posts-holder",
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/tree-of-love-mammogram-financial-assistance-program/": [
          "#wpb-content-root > div:nth-child(3)",
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/vascular-care/": [
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(5)",
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/womens-health/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ]
      }
    },
    {
      "name": "hero-banner",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/2018-annual-report/": [
          "#wpb-content-root > div:nth-child(2)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1553881157789"
        ],
        "https://www.beaconhealthsystem.org/partner-of-notre-dame-athletics/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue.nd-wellness-newsletter"
        ],
        "https://www.beaconhealthsystem.org/transforming-community-health/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue.nd-hype-video-section"
        ]
      }
    },
    {
      "name": "columns-media",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/2018-annual-report/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1554087477330",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1554086592329"
        ],
        "https://www.beaconhealthsystem.org/bariatric-surgery-services/": [
          "#wpb-content-root > div:nth-child(1)",
          "#wpb-content-root > div:nth-child(3)"
        ],
        "https://www.beaconhealthsystem.org/beacon-food-relief-collaborative/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.section-beacon-relief"
        ],
        "https://www.beaconhealthsystem.org/beacon-urology-care/": [
          "#wpb-content-root > div:nth-child(1)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple"
        ],
        "https://www.beaconhealthsystem.org/breast-cancer/": [
          "#wpb-content-root > div:nth-child(1)"
        ],
        "https://www.beaconhealthsystem.org/complete-cancer-care/": [
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(2)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange"
        ],
        "https://www.beaconhealthsystem.org/complete-heart-care/": [
          "#wpb-content-root > div:nth-child(1)",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue",
          "#wpb-content-root > div:nth-child(6)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-berry"
        ],
        "https://www.beaconhealthsystem.org/finess/": [
          "#wpb-content-root > div:nth-of-type(2)",
          "#inspire-row-background"
        ],
        "https://www.beaconhealthsystem.org/heart-vascular-stroke-care/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple"
        ],
        "https://www.beaconhealthsystem.org/ian/": [
          "#wpb-content-root > div:nth-of-type(1)",
          "#inspire-row-background",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1620852884490"
        ],
        "https://www.beaconhealthsystem.org/infusion-therapy/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple"
        ],
        "https://www.beaconhealthsystem.org/laboratory-services/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue"
        ],
        "https://www.beaconhealthsystem.org/laurie/": [
          "#wpb-content-root > div:nth-of-type(1)",
          "#inspire-row-background"
        ],
        "https://www.beaconhealthsystem.org/mammography/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple",
          "#wpb-content-root > div:nth-child(8)"
        ],
        "https://www.beaconhealthsystem.org/martin/": [
          "#wpb-content-root > div:nth-of-type(1)",
          "#inspire-row-background"
        ],
        "https://www.beaconhealthsystem.org/neurological-care/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple",
          "#joint-commision-section"
        ],
        "https://www.beaconhealthsystem.org/news/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1609536406108"
        ],
        "https://www.beaconhealthsystem.org/nutritional-counseling/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple",
          "#wpb-content-root > div:nth-child(3)"
        ],
        "https://www.beaconhealthsystem.org/partner-of-notre-dame-athletics/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.hero-nd-blue > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner"
        ],
        "https://www.beaconhealthsystem.org/ready-to-serve/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple"
        ],
        "https://www.beaconhealthsystem.org/rehabilitation-care-team/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple"
        ],
        "https://www.beaconhealthsystem.org/rehabilitation-services/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-berry"
        ],
        "https://www.beaconhealthsystem.org/safety-quality/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple"
        ],
        "https://www.beaconhealthsystem.org/services/family-medicine/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue"
        ],
        "https://www.beaconhealthsystem.org/services/medical/is-it-the-flu-a-cold-rsv-or-covid/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue"
        ],
        "https://www.beaconhealthsystem.org/transforming-community-health/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.hero-nd-blue > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner"
        ],
        "https://www.beaconhealthsystem.org/tree-of-love-mammogram-financial-assistance-program/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple"
        ],
        "https://www.beaconhealthsystem.org/vascular-care/": [
          "#wpb-content-root > div:nth-child(1)"
        ],
        "https://www.beaconhealthsystem.org/womens-health/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple"
        ]
      }
    },
    {
      "name": "alert-banner",
      "instances": [
        "section.header-notice"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/bariatric-surgery-services/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/beacon-food-relief-collaborative/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/beacon-urology-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/breast-cancer/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/complete-cancer-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/complete-heart-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/finess/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/heart-education-and-resources/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/heart-vascular-stroke-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/ian/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/infusion-therapy/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/laboratory-services/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/laurie/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/library/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/mammography/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/martin/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/neurological-care-team/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/neurological-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/neurology/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/news/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/nutritional-counseling/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/partner-of-notre-dame-athletics/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/ready-to-serve/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/rehabilitation-care-team/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/rehabilitation-services/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/safety-quality/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/services/family-medicine/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/services/medical/is-it-the-flu-a-cold-rsv-or-covid/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/spine-back-pain-treatments/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/stroke-education-and-resources-2/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/transforming-community-health/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/tree-of-love-mammogram-financial-assistance-program/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/vascular-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/womens-health/": [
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
        "https://www.beaconhealthsystem.org/bariatric-surgery-services/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/beacon-food-relief-collaborative/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/beacon-urology-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/breast-cancer/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/complete-cancer-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/complete-heart-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/finess/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/heart-education-and-resources/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/heart-vascular-stroke-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/ian/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/infusion-therapy/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/laboratory-services/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/laurie/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/library/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.beacon_breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/mammography/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/martin/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/neurological-care-team/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/neurological-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/neurology/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/news/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/nutritional-counseling/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/partner-of-notre-dame-athletics/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/ready-to-serve/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/rehabilitation-care-team/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/rehabilitation-services/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/safety-quality/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/services/family-medicine/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/services/medical/is-it-the-flu-a-cold-rsv-or-covid/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/spine-back-pain-treatments/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/stroke-education-and-resources-2/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/transforming-community-health/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/tree-of-love-mammogram-financial-assistance-program/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/vascular-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/womens-health/": [
          "#breadcrumbs"
        ]
      }
    },
    {
      "name": "cards-teaser",
      "instances": [
        "div.be-related-link-container",
        "div.blog-three-up"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/bariatric-surgery-services/": [
          "#wpb-content-root > div:nth-child(2)",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/beacon-food-relief-collaborative/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/beacon-urology-care/": [
          "#wpb-content-root > div:nth-child(10) > div > div > div > div > div > div > div > div > div > div > div > div > div",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/breast-cancer/": [
          "#wpb-content-root > div:nth-child(8) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "#wpb-content-root > div:nth-child(11) > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > div > div",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/complete-cancer-care/": [
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > div > div",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/complete-heart-care/": [
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "#wpb-content-root > div:nth-child(8) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/finess/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/heart-education-and-resources/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/heart-vascular-stroke-care/": [
          "#wpb-content-root > div:nth-child(3)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/ian/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/infusion-therapy/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/laboratory-services/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/laurie/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/library/": [
          "body > div.wrapper > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/mammography/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.vc_custom_1679579968462 > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/martin/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/neurological-care-team/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/neurological-care/": [
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/neurology/": [
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > div > div",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/news/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/nutritional-counseling/": [
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue > div > div > div > div > div > div > div > div",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/partner-of-notre-dame-athletics/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue.nd-news-stories > div > div > div > div > div > div > div > div > div > div.latest_post_holder.boxes.three_columns.one_row",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/ready-to-serve/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1616779135770 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/rehabilitation-care-team/": [
          "#wpb-content-root > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > div",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/rehabilitation-services/": [
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/safety-quality/": [
          "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/services/family-medicine/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/services/medical/is-it-the-flu-a-cold-rsv-or-covid/": [
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "#wpb-content-root > div:nth-child(8) > div > div > div > div > div > div > div > div",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/spine-back-pain-treatments/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/stroke-education-and-resources-2/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/transforming-community-health/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/tree-of-love-mammogram-financial-assistance-program/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/vascular-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/womens-health/": [
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > div > div",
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
        "https://www.beaconhealthsystem.org/bariatric-surgery-services/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/beacon-urology-care/": [
          "#yext-provider-cards > div.providers-title",
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/complete-heart-care/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted > div"
        ],
        "https://www.beaconhealthsystem.org/heart-vascular-stroke-care/": [
          "#yext-provider-cards > div.providers-title",
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/neurological-care-team/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/neurological-care/": [
          "#yext-provider-cards > div.providers-title",
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/neurology/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/nutritional-counseling/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/ready-to-serve/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted > div"
        ],
        "https://www.beaconhealthsystem.org/services/family-medicine/": [
          "#yext-provider-cards > div.providers-title",
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/services/medical/is-it-the-flu-a-cold-rsv-or-covid/": [
          "#yext-provider-cards > div.providers-title",
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/vascular-care/": [
          "#yext-provider-cards > div.providers-title",
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/womens-health/": [
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > div > div.providers-slider.slick-initialized.slick-slider.slick-dotted",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div:nth-child(2) > div > div > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ]
      }
    },
    {
      "name": "embed-video",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/beacon-food-relief-collaborative/": [
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element"
        ],
        "https://www.beaconhealthsystem.org/partner-of-notre-dame-athletics/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue.nd-hype-video-section"
        ]
      }
    },
    {
      "name": "location-cards",
      "instances": [
        "#yext-location-cards > div.scroller"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/beacon-urology-care/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/heart-vascular-stroke-care/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/infusion-therapy/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/laboratory-services/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/mammography/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/neurological-care/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/nutritional-counseling/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/rehabilitation-services/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/services/family-medicine/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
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
        "https://www.beaconhealthsystem.org/beacon-urology-care/": [
          "#yext-faq > div > div.yext-question-container.\\34 283286474370480080",
          "#yext-faq > div > div.yext-question-container.\\37 132717254277196226",
          "#yext-faq > div > div.yext-question-container.\\37 978234390377664090",
          "#yext-faq > div > div.yext-question-container.\\38 350922719703962355",
          "#yext-faq > div > div.yext-question-container.\\38 87368313253614882"
        ],
        "https://www.beaconhealthsystem.org/laboratory-services/": [
          "#yext-faq > div > div.yext-question-container.\\36 973522059255846426",
          "#yext-faq > div > div.yext-question-container.\\35 326558718686899190",
          "#yext-faq > div > div.yext-question-container.\\33 677835980493968919",
          "#yext-faq > div > div.yext-question-container.\\33 577203077019228087",
          "#yext-faq > div > div.yext-question-container.\\34 940193741559074651",
          "#yext-faq > div > div.yext-question-container.\\39 134189567143188830",
          "#yext-faq > div > div.yext-question-container.\\39 62537111338912605"
        ],
        "https://www.beaconhealthsystem.org/mammography/": [
          "#wpb-content-root > div:nth-child(6) > div > div > div > div > div.q_accordion_holder.clearfix.wpb_content_element.accordion.without_icon.not-column-inherit.ui-accordion.ui-widget.ui-helper-reset"
        ],
        "https://www.beaconhealthsystem.org/neurological-care/": [
          "#yext-faq > div > div.yext-question-container.FAQ-453",
          "#yext-faq > div > div.yext-question-container.FAQ-451",
          "#yext-faq > div > div.yext-question-container.FAQ-454",
          "#yext-faq > div > div.yext-question-container.FAQ-452",
          "#yext-faq > div > div.yext-question-container.FAQ-455",
          "#yext-faq > div > div.yext-question-container.FAQ-215",
          "#yext-faq > div > div.yext-question-container.FAQ-237",
          "#yext-faq > div > div.yext-question-container.FAQ-238"
        ],
        "https://www.beaconhealthsystem.org/nutritional-counseling/": [
          "#wpb-content-root > div:nth-child(4) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "#yext-faq > div > div.yext-question-container.FAQ-251",
          "#yext-faq > div > div.yext-question-container.FAQ-382",
          "#yext-faq > div > div.yext-question-container.FAQ-441",
          "#yext-faq > div > div.yext-question-container.FAQ-409",
          "#yext-faq > div > div.yext-question-container.FAQ-257",
          "#yext-faq > div > div.yext-question-container.FAQ-444",
          "#yext-faq > div > div.yext-question-container.FAQ-396",
          "#yext-faq > div > div.yext-question-container.FAQ-224",
          "#yext-faq > div > div.yext-question-container.FAQ-494",
          "#yext-faq > div > div.yext-question-container.FAQ-252",
          "#yext-faq > div > div.yext-question-container.FAQ-250"
        ],
        "https://www.beaconhealthsystem.org/rehabilitation-care-team/": [
          "#yext-faq > div > div.yext-question-container.FAQ-83",
          "#yext-faq > div > div.yext-question-container.FAQ-219",
          "#yext-faq > div > div.yext-question-container.FAQ-216",
          "#yext-faq > div > div.yext-question-container.FAQ-240",
          "#yext-faq > div > div.yext-question-container.FAQ-197",
          "#yext-faq > div > div.yext-question-container.FAQ-225",
          "#yext-faq > div > div.yext-question-container.FAQ-217",
          "#yext-faq > div > div.yext-question-container.FAQ-454",
          "#yext-faq > div > div.yext-question-container.FAQ-218",
          "#yext-faq > div > div.yext-question-container.FAQ-461",
          "#yext-faq > div > div.yext-question-container.FAQ-198",
          "#yext-faq > div > div.yext-question-container.FAQ-196",
          "#yext-faq > div > div.yext-question-container.FAQ-226",
          "#yext-faq > div > div.yext-question-container.FAQ-220",
          "#yext-faq > div > div.yext-question-container.FAQ-215",
          "#yext-faq > div > div.yext-question-container.FAQ-241",
          "#yext-faq > div > div.yext-question-container.FAQ-237",
          "#yext-faq > div > div.yext-question-container.FAQ-238",
          "#yext-faq > div > div.yext-question-container.FAQ-199"
        ],
        "https://www.beaconhealthsystem.org/services/medical/is-it-the-flu-a-cold-rsv-or-covid/": [
          "#yext-faq > div > div.yext-question-container.FAQ-368",
          "#yext-faq > div > div.yext-question-container.FAQ-391",
          "#yext-faq > div > div.yext-question-container.FAQ-386",
          "#yext-faq > div > div.yext-question-container.FAQ-420",
          "#yext-faq > div > div.yext-question-container.FAQ-424",
          "#yext-faq > div > div.yext-question-container.FAQ-387",
          "#yext-faq > div > div.yext-question-container.FAQ-398",
          "#yext-faq > div > div.yext-question-container.FAQ-432",
          "#yext-faq > div > div.yext-question-container.FAQ-410",
          "#yext-faq > div > div.yext-question-container.FAQ-411",
          "#yext-faq > div > div.yext-question-container.FAQ-392"
        ],
        "https://www.beaconhealthsystem.org/transforming-community-health/": [
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(1)",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(3)",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(4)",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(5)",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(6)",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(7)",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(8)",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(9)"
        ],
        "https://www.beaconhealthsystem.org/tree-of-love-mammogram-financial-assistance-program/": [
          "#yext-faq > div > div.yext-question-container.\\35 597487495698484853",
          "#yext-faq > div > div.yext-question-container.\\37 494124751754476820",
          "#yext-faq > div > div.yext-question-container.\\32 213555569236865443",
          "#yext-faq > div > div.yext-question-container.\\36 083287673872544319",
          "#yext-faq > div > div.yext-question-container.\\34 213456156842197532",
          "#yext-faq > div > div.yext-question-container.\\37 956761940022778345",
          "#yext-faq > div > div.yext-question-container.\\31 077087394196206353"
        ],
        "https://www.beaconhealthsystem.org/womens-health/": [
          "#yext-faq > div > div.yext-question-container.FAQ-232",
          "#yext-faq > div > div.yext-question-container.FAQ-371",
          "#yext-faq > div > div.yext-question-container.FAQ-373"
        ]
      }
    },
    {
      "name": "event-list",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/complete-cancer-care/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue"
        ],
        "https://www.beaconhealthsystem.org/partner-of-notre-dame-athletics/": [
          "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-common-c-loader__dot.tribe-common-c-loader__dot--third",
          "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > section > div.tribe-events-c-subscribe-dropdown__container"
        ]
      }
    },
    {
      "name": "columns-callout",
      "instances": [
        "#inspire-row-4col"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/finess/": [
          "#inspire-row-4col"
        ],
        "https://www.beaconhealthsystem.org/ian/": [
          "#inspire-row-4col"
        ],
        "https://www.beaconhealthsystem.org/laurie/": [
          "#inspire-row-4col"
        ],
        "https://www.beaconhealthsystem.org/martin/": [
          "#inspire-row-4col"
        ]
      }
    },
    {
      "name": "embed-form",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/finess/": [
          "#wpb-content-root > div:nth-of-type(5)"
        ],
        "https://www.beaconhealthsystem.org/ian/": [
          "#wpb-content-root > div:nth-of-type(5)"
        ],
        "https://www.beaconhealthsystem.org/laurie/": [
          "#wpb-content-root > div:nth-of-type(4)"
        ],
        "https://www.beaconhealthsystem.org/martin/": [
          "#wpb-content-root > div:nth-of-type(4)"
        ]
      }
    },
    {
      "name": "library-index",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/library/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width"
        ]
      }
    },
    {
      "name": "event-details",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/partner-of-notre-dame-athletics/": [
          "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > section > nav"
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "columns-callout",
        "embed-video",
        "embed-form",
        "event-list",
        "event-details",
        "library-index",
        "article-list",
        "hero-banner",
        "cards-teaser"
      ],
      "defaultContent": [
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1554087429852 > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1554087429852 > div > div > div > div > div.wpb_single_image.wpb_content_element.vc_align_center",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1554086699149 > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.spotlight-row.vc_custom_1553878885243 > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue > div > div > div > div > div > div > div > div > div > div > div > h2",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(2)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue > div > div > div > div > div > div > div > div > div > div > div > ul",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(4)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(5)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(6)",
        "#wpb-content-root > div:nth-child(5)",
        "#wpb-content-root > div:nth-child(6) > div > div > div > div > div > div > div > div > div > div > div > h2",
        "#wpb-content-root > div:nth-child(6) > div > div > div > div > div > div > div > div > div > div > div > p",
        "#wpb-content-root > div:nth-child(6) > div > div > div > div > div > div > div > div > div > div > div > ul",
        "#wpb-content-root > div:nth-child(7)",
        "#wpb-content-root > div:nth-child(8)",
        "#wpb-content-root > div:nth-child(9) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#yext-provider-cards > div.providers-title",
        "body > div.wrapper > div > div > div > div.inspiring-stories-container > h3",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner > div > div > div > div > div > div > div > div > h3",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner > div > div > div > div > div > div > div > div > div > div:nth-child(1)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner > div > div > div > div > div > div > div > div > div > div:nth-child(2)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner > div > div > div > div > div > div > div > div > div > div:nth-child(3)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner > div > div > div > div > div > div > div > div > div > div:nth-child(4)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-child(4)",
        "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-block-header",
        "#wpb-content-root > div:nth-child(2)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.section-light-gray",
        "#wpb-content-root > div:nth-child(6)",
        "#yext-location-cards > div.location-title",
        "#wpb-content-root > div:nth-child(10) > div > div > div > div > div > div > div > div > div > div > div > div > h3",
        "#wpb-content-root > div:nth-child(11) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.section-beacon-light-gray > div > div > div > div > div:nth-child(2)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.section-beacon-light-gray > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-child(7) > div > div > div > div > div > div > div > div > div > div:nth-child(1)",
        "#wpb-content-root > div:nth-child(7) > div > div > div > div > div > div > div > div > div > div:nth-child(2)",
        "#wpb-content-root > div:nth-child(8) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-child(10)",
        "#wpb-content-root > div:nth-child(11) > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > div > h3",
        "#wpb-content-root > div:nth-child(11) > div > div > div > div > div > div > div > div > div > div:nth-child(2)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(1)",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > div > h3",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > div > p",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1675701563770",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-of-type(6)",
        "#wpb-content-root > div:nth-child(3)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.vc_custom_1663124228862 > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-of-type(5)",
        "body > div.wrapper > div > div > div.be-ix-link-block > div > div.be-block-header",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.vc_custom_1679579968462 > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.vc_custom_1679579968462 > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > h3",
        "#wpb-content-root > div:nth-child(6) > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1628799173871 > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple > div > div > div > div > div > div > div > div > div > div > div > h2",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple > div > div > div > div > div > div > div > div > div > div > div > ul",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > h2:nth-child(1)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(2)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > h2:nth-child(3)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(4)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(5)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > h3:nth-child(6)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(7)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(8)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(9)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(10)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > h2:nth-child(11)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(12)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > ul",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > h3:nth-child(14)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(15)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > h3:nth-child(16)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(17)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(18)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > h3:nth-child(19)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(20)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-child(4) > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue > div > div > div > div > div > div > div > h3",
        "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.light-gray-section > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue.nd-news-stories > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1616779135770 > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > h2",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > p",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > ul",
        "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > h3",
        "#wpb-content-root > div:nth-child(2) > div > div:nth-child(1)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div:nth-child(1)",
        "#wpb-content-root > div:nth-child(8) > div > div > div > div > div > div > div > h3",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div > div > h2",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(2)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(3)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div > div > ul",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(5)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div > div > h3:nth-child(6)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(7)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(8)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div > div > h3:nth-child(9)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(10)",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(2)",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(4)",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(5)",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > h3:nth-child(6)",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(7)",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(8)",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > h3:nth-child(9)",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div > div > p:nth-child(10)",
        "#wpb-content-root > div:nth-child(11)",
        "#wpb-content-root > div:nth-child(12)",
        "#wpb-content-root > div:nth-child(14)",
        "#wpb-content-root > div:nth-child(16)",
        "#wpb-content-root > div:nth-child(17)",
        "#wpb-content-root > div:nth-child(18)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(3)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div:nth-child(1) > div > div > div.providers-title",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div:nth-child(2) > div > div > div.providers-title",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
        "#wpb-content-root > div:nth-child(9)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple",
        "#wpb-content-root > div:nth-child(15)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-berry",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(2)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange",
        "#wpb-content-root > div:nth-child(13)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1609538679818"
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "columns-callout",
        "embed-video",
        "embed-form",
        "event-list",
        "event-details",
        "library-index",
        "article-list",
        "hero-banner",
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "columns-callout",
        "embed-video",
        "embed-form",
        "event-list",
        "event-details",
        "library-index",
        "article-list",
        "hero-banner",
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "columns-callout",
        "embed-video",
        "embed-form",
        "event-list",
        "event-details",
        "library-index",
        "article-list",
        "hero-banner",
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "columns-callout",
        "embed-video",
        "embed-form",
        "event-list",
        "event-details",
        "library-index",
        "article-list",
        "hero-banner",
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "columns-callout",
        "embed-video",
        "embed-form",
        "event-list",
        "event-details",
        "library-index",
        "article-list",
        "hero-banner",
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "columns-callout",
        "embed-video",
        "embed-form",
        "event-list",
        "event-details",
        "library-index",
        "article-list",
        "hero-banner",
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "columns-callout",
        "embed-video",
        "embed-form",
        "event-list",
        "event-details",
        "library-index",
        "article-list",
        "hero-banner",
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "columns-callout",
        "embed-video",
        "embed-form",
        "event-list",
        "event-details",
        "library-index",
        "article-list",
        "hero-banner",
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "columns-callout",
        "embed-video",
        "embed-form",
        "event-list",
        "event-details",
        "library-index",
        "article-list",
        "hero-banner",
        "cards-teaser"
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "columns-callout",
        "embed-video",
        "embed-form",
        "event-list",
        "event-details",
        "library-index",
        "article-list",
        "hero-banner",
        "cards-teaser"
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "columns-callout",
        "embed-video",
        "embed-form",
        "event-list",
        "event-details",
        "library-index",
        "article-list",
        "hero-banner",
        "cards-teaser"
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "columns-callout",
        "embed-video",
        "embed-form",
        "event-list",
        "event-details",
        "library-index",
        "article-list",
        "hero-banner",
        "cards-teaser"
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "columns-callout",
        "embed-video",
        "embed-form",
        "event-list",
        "event-details",
        "library-index",
        "article-list",
        "hero-banner",
        "cards-teaser"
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "columns-callout",
        "embed-video",
        "embed-form",
        "event-list",
        "event-details",
        "library-index",
        "article-list",
        "hero-banner",
        "cards-teaser"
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "columns-callout",
        "embed-video",
        "embed-form",
        "event-list",
        "event-details",
        "library-index",
        "article-list",
        "hero-banner",
        "cards-teaser"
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "columns-callout",
        "embed-video",
        "embed-form",
        "event-list",
        "event-details",
        "library-index",
        "article-list",
        "hero-banner",
        "cards-teaser"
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "columns-callout",
        "embed-video",
        "embed-form",
        "event-list",
        "event-details",
        "library-index",
        "article-list",
        "hero-banner",
        "cards-teaser"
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "columns-callout",
        "embed-video",
        "embed-form",
        "event-list",
        "event-details",
        "library-index",
        "article-list",
        "hero-banner",
        "cards-teaser"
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "columns-callout",
        "embed-video",
        "embed-form",
        "event-list",
        "event-details",
        "library-index",
        "article-list",
        "hero-banner",
        "cards-teaser"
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
    "https://www.beaconhealthsystem.org/2018-annual-report/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/bariatric-surgery-services/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/beacon-food-relief-collaborative/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/beacon-urology-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/breast-cancer/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/complete-cancer-care/": [
      "div.blog-three-up > div:nth-child(1) > a:nth-child(1)",
      "div.blog-three-up > div:nth-child(2) > a:nth-child(1)",
      "a.wp-video-popup",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/complete-heart-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/finess/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/heart-education-and-resources/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/heart-vascular-stroke-care/": [
      "div.blog-three-up > div:nth-child(1) > a:nth-child(1)",
      "a.wp-video-popup",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/ian/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/infusion-therapy/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/laboratory-services/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/laurie/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/library/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/mammography/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/martin/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/neurological-care-team/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/neurological-care/": [
      "div.blog-three-up > div:nth-child(1) > a:nth-child(1)",
      "div.blog-three-up > div:nth-child(2) > a:nth-child(1)",
      "a.wp-video-popup",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/neurology/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/news/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/nutritional-counseling/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/partner-of-notre-dame-athletics/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/ready-to-serve/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/rehabilitation-care-team/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/rehabilitation-services/": [
      "div.blog-three-up > div:nth-child(1) > a:nth-child(1)",
      "div.blog-three-up > div:nth-child(2) > a:nth-child(1)",
      "a.wp-video-popup",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/safety-quality/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/services/family-medicine/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/services/medical/is-it-the-flu-a-cold-rsv-or-covid/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/spine-back-pain-treatments/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/stroke-education-and-resources-2/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/transforming-community-health/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/tree-of-love-mammogram-financial-assistance-program/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/vascular-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/womens-health/": [
      "div.geo-modal"
    ]
  }
};

const parsers = {
  'article-list': articleListParser,
  'hero-banner': heroBannerParser,
  'columns-media': columnsMediaParser,
  'alert-banner': alertBannerParser,
  'breadcrumbs': breadcrumbsParser,
  'cards-teaser': cardsTeaserParser,
  'cards-provider': cardsProviderParser,
  'embed-video': embedVideoParser,
  'location-cards': locationCardsParser,
  'accordion-faq': accordionFaqParser,
  'event-list': eventListParser,
  'columns-callout': columnsCalloutParser,
  'embed-form': embedFormParser,
  'library-index': libraryIndexParser,
  'event-details': eventDetailsParser,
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
