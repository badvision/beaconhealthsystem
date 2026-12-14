/* eslint-disable */
/* global WebImporter */

import alertBannerParser from './parsers/alert-banner.js';
import breadcrumbsParser from './parsers/breadcrumbs.js';
import columnsMediaParser from './parsers/columns-media.js';
import accordionFaqParser from './parsers/accordion-faq.js';
import articleListParser from './parsers/article-list.js';
import cardsTeaserParser from './parsers/cards-teaser.js';
import locationCardsParser from './parsers/location-cards.js';
import cardsProviderParser from './parsers/cards-provider.js';
import beaconButtonsTransformer from './transformers/beacon-buttons.js';
import beaconCleanupTransformer from './transformers/beacon-cleanup.js';
import beaconEventsTransformer from './transformers/beacon-events.js';
import beaconLinksTransformer from './transformers/beacon-links.js';
import beaconNewsTransformer from './transformers/beacon-news.js';
import beaconSectionsTransformer from './transformers/beacon-sections.js';
import beaconWiringTransformer from './transformers/beacon-wiring.js';
import { limitPath } from './links/rewrite.js';

const PAGE_TEMPLATE = {
  "name": "dark-hero-page",
  "urls": [
    "https://www.beaconhealthsystem.org/access-patient-portals/",
    "https://www.beaconhealthsystem.org/beacon-connected-care/",
    "https://www.beaconhealthsystem.org/emergency-and-trauma-care/",
    "https://www.beaconhealthsystem.org/neurosurgery/",
    "https://www.beaconhealthsystem.org/patients-and-visitors/",
    "https://www.beaconhealthsystem.org/pay-your-bill/",
    "https://www.beaconhealthsystem.org/scholarships/"
  ],
  "description": "Full-width page opening with a white heading on a dark banner, followed by content sections and card rows",
  "blocks": [
    {
      "name": "alert-banner",
      "instances": [
        "section.header-notice"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/access-patient-portals/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/beacon-connected-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/emergency-and-trauma-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/neurosurgery/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/patients-and-visitors/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/pay-your-bill/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/scholarships/": [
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
        "https://www.beaconhealthsystem.org/access-patient-portals/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/beacon-connected-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/emergency-and-trauma-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/neurosurgery/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/patients-and-visitors/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/pay-your-bill/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/scholarships/": [
          "#breadcrumbs"
        ]
      }
    },
    {
      "name": "columns-media",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/access-patient-portals/": [
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div:nth-child(2)",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple-phone"
        ],
        "https://www.beaconhealthsystem.org/beacon-connected-care/": [
          "#wpb-content-root > div:nth-child(2)"
        ],
        "https://www.beaconhealthsystem.org/emergency-and-trauma-care/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1603141452757 > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner"
        ],
        "https://www.beaconhealthsystem.org/scholarships/": [
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.vc_custom_1634672125516"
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
        "https://www.beaconhealthsystem.org/access-patient-portals/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.vc_custom_1770239127056 > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.vc_custom_1751380706953 > div > div > div:nth-child(1)",
          "#yext-faq > div > div.yext-question-container.\\35 999015626967324121",
          "#yext-faq > div > div.yext-question-container.\\36 915506236575219076",
          "#yext-faq > div > div.yext-question-container.\\38 446876650300474285",
          "#yext-faq > div > div.yext-question-container.\\31 021060483536086121",
          "#yext-faq > div > div.yext-question-container.\\38 074231213528275362",
          "#yext-faq > div > div.yext-question-container.\\38 747660968412628514",
          "#yext-faq > div > div.yext-question-container.\\34 160325753196058782",
          "#yext-faq > div > div.yext-question-container.\\31 730928078532843633",
          "#yext-faq > div > div.yext-question-container.\\35 711524676738985625",
          "#yext-faq > div > div.yext-question-container.\\35 599299388204132764",
          "#yext-faq > div > div.yext-question-container.\\32 615203781588204666",
          "#yext-faq > div > div.yext-question-container.\\38 878988971693639853"
        ],
        "https://www.beaconhealthsystem.org/beacon-connected-care/": [
          "#yext-faq > div > div.yext-question-container.FAQ-486",
          "#yext-faq > div > div.yext-question-container.FAQ-489",
          "#yext-faq > div > div.yext-question-container.FAQ-491",
          "#yext-faq > div > div.yext-question-container.FAQ-488",
          "#yext-faq > div > div.yext-question-container.FAQ-490",
          "#yext-faq > div > div.yext-question-container.FAQ-481",
          "#yext-faq > div > div.yext-question-container.FAQ-483",
          "#yext-faq > div > div.yext-question-container.FAQ-492",
          "#yext-faq > div > div.yext-question-container.FAQ-493",
          "#yext-faq > div > div.yext-question-container.FAQ-484",
          "#yext-faq > div > div.yext-question-container.FAQ-485",
          "#yext-faq > div > div.yext-question-container.FAQ-494",
          "#yext-faq > div > div.yext-question-container.FAQ-487"
        ],
        "https://www.beaconhealthsystem.org/pay-your-bill/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-white.vc_custom_1751381195584 > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.content-inner-970 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.vc_custom_1791832317369",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-white.vc_custom_1751381195584 > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.content-inner-970 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.vc_custom_1789065544203 > div > div > div:nth-child(1)"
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
        "https://www.beaconhealthsystem.org/access-patient-portals/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/beacon-connected-care/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/emergency-and-trauma-care/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/neurosurgery/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/patients-and-visitors/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/pay-your-bill/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/scholarships/": [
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
        "https://www.beaconhealthsystem.org/beacon-connected-care/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/emergency-and-trauma-care/": [
          "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > div > div > div > div > div",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/neurosurgery/": [
          "#wpb-content-root > div:nth-child(5)",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/patients-and-visitors/": [
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div:nth-child(3)",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div:nth-child(4)",
          "#wpb-content-root > div:nth-child(4) > div > div > div > div > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(4) > div > div > div > div > div:nth-child(3)",
          "#wpb-content-root > div:nth-child(4) > div > div > div > div > div:nth-child(4)",
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.service-cards-container",
          "#wpb-content-root > div:nth-child(6) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.service-cards-container",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/pay-your-bill/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-white.vc_custom_1751381131103",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/scholarships/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ]
      }
    },
    {
      "name": "location-cards",
      "instances": [
        "#yext-location-cards > div.scroller"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/emergency-and-trauma-care/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/patients-and-visitors/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ]
      }
    },
    {
      "name": "cards-provider",
      "instances": [
        "#yext-provider-cards > div.providers-slider"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/neurosurgery/": [
          "#yext-provider-cards > div.providers-title",
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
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
        "article-list",
        "cards-teaser"
      ],
      "defaultContent": [
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple-new",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-white.vc_custom_1751380543705 > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div:nth-child(1)",
        "#wpb-content-root > div:nth-child(4)",
        "#wpb-content-root > div:nth-child(6)",
        "#wpb-content-root > div:nth-child(7)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.vc_custom_1770239127056 > div > div > div > div > div > div > div > div > div > div:nth-child(1)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.vc_custom_1770239127056 > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1751380831719",
        "#wpb-content-root > div:nth-child(11) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > h2",
        "#wpb-content-root > div:nth-child(11) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > p",
        "body > div.wrapper > div > div > div > div.inspiring-stories-container > h3",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > h2",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1603141452757 > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > div > div > div > div > h2",
        "#wpb-content-root > div:nth-child(6) > div > div > div > div > div > div > div > div > div > div > div > div > h2",
        "#wpb-content-root > div:nth-child(6) > div > div > div > div > div > div > div > div > div > div > div > div > p",
        "#wpb-content-root > div:nth-child(8) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1771268412466",
        "#yext-location-cards > div.location-title",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.new-design-section-blue > div > div > div > div > div > div > h1",
        "#wpb-content-root > div:nth-child(2)",
        "#procedures",
        "#brain-conditions",
        "#spinal-conditions",
        "#vascular-disorders",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-grey.vc_custom_1751378561603",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1751376608854",
        "#wpb-content-root > div:nth-child(4) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1751376647924",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1751376834275",
        "#wpb-content-root > div:nth-child(6) > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-white.vc_custom_1751381058166",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-white.vc_custom_1751381195584 > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-white.vc_custom_1751381195584 > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.content-inner-970 > div > div > div > div > div:nth-child(1)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-white.vc_custom_1751381195584 > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.content-inner-970 > div > div > div > div > div:nth-child(3)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1635348277826",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.wpb_single_image.wpb_content_element.vc_align_left",
        "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-block-header",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-white.vc_custom_1751380543705 > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.portal-row.vc_custom_1751380599852",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.vc_custom_1770239127056 > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.vc_custom_1751380706953 > div > div > div:nth-child(2)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.vc_custom_1770239127056 > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.vc_custom_1751380706953 > div > div > div:nth-child(3)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.vc_custom_1770239127056 > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.vc_custom_1751380706953 > div > div > div:nth-child(4)",
        "#wpb-content-root > div:nth-child(6) > div > div > div > div > div > div > div > div > div > div > div > div > div > div > div:nth-child(1)",
        "#wpb-content-root > div:nth-child(6) > div > div > div > div > div > div > div > div > div > div > div > div > div > div > div:nth-child(2)",
        "#wpb-content-root > div:nth-child(6) > div > div > div > div > div > div > div > div > div > div > div > div > div > div > div:nth-child(3)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.new-design-section-blue > div > div > div > div > div > div > div",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-white.vc_custom_1751381195584 > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.content-inner-970 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.vc_custom_1789065544203 > div > div > div:nth-child(2)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-white.vc_custom_1751381195584 > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.content-inner-970 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.vc_custom_1789065544203 > div > div > div:nth-child(3)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-white.vc_custom_1751381195584 > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.content-inner-970 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.vc_custom_1789065544203 > div > div > div:nth-child(4)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-white.vc_custom_1751381195584 > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.content-inner-970 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.vc_custom_1789065544203 > div > div > div:nth-child(5)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-white.vc_custom_1751381195584 > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.content-inner-970 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.vc_custom_1789065544203 > div > div > div:nth-child(6)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-white.vc_custom_1751381195584 > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.content-inner-970 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.vc_custom_1789065544203 > div > div > div:nth-child(7)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-white.vc_custom_1751381195584 > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.content-inner-970 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.vc_custom_1789065544203 > div > div > div:nth-child(8)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-white.vc_custom_1751381195584 > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.content-inner-970 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.vc_custom_1789065544203 > div > div > div:nth-child(9)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-white.vc_custom_1751381195584 > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.content-inner-970 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.vc_custom_1789065544203 > div > div > div:nth-child(10)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1634671977964",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.newsletter-container-inline.vc_custom_1751380812517",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.newsletter-container-inline",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1635348257935",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1603141322862",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1603205700628",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-berry",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1635348243381",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.new-design-section-blue > div > div > div > div > div > div > ul"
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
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
        "columns-media",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "article-list",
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
        "article-list",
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
        "article-list",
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
        "article-list",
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
        "article-list",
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
        "article-list",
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
        "article-list",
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
        "article-list",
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
        "article-list",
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
        "article-list",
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
        "article-list",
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
    "https://www.beaconhealthsystem.org/access-patient-portals/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/beacon-connected-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/emergency-and-trauma-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/neurosurgery/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/patients-and-visitors/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/pay-your-bill/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/scholarships/": [
      "div.geo-modal"
    ]
  }
};

const parsers = {
  'alert-banner': alertBannerParser,
  'breadcrumbs': breadcrumbsParser,
  'columns-media': columnsMediaParser,
  'accordion-faq': accordionFaqParser,
  'article-list': articleListParser,
  'cards-teaser': cardsTeaserParser,
  'location-cards': locationCardsParser,
  'cards-provider': cardsProviderParser,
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
