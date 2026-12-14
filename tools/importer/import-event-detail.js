/* eslint-disable */
/* global WebImporter */

import alertBannerParser from './parsers/alert-banner.js';
import eventListParser from './parsers/event-list.js';
import eventDetailsParser from './parsers/event-details.js';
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
  "name": "event-detail",
  "urls": [
    "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2026-11/",
    "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2026/",
    "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-2/",
    "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-3/",
    "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-4/",
    "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-5/",
    "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-6/",
    "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027/",
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026-10/",
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026-11/",
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026-12/",
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026/",
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-10/",
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-11/",
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-2/",
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-3/",
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-4/",
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-5/",
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-6/",
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-7/",
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-8/",
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-9/",
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027/",
    "https://www.beaconhealthsystem.org/event/breasting-for-success-egh-2027/",
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-10/",
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-11/",
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-12/",
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-2/",
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-10/",
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-11/",
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-12/",
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-13/",
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-2/",
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-3/",
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-4/",
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-6/",
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-7/",
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-8/",
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-9/",
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027/",
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2026-6/",
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2026/",
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-2/",
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-3/",
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-4/",
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-5/",
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027/",
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1day-class-egh-2027/",
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-class-egh-2027-2/",
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-class-egh-2027-3/",
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-class-egh-2027/",
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2026-6/",
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2026/",
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2027-2/",
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2027-3/",
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2027/",
    "https://www.beaconhealthsystem.org/event/preparing-for-childbirth-class-3-week-series-memorial-hospital-2026/2026-10-08/",
    "https://www.beaconhealthsystem.org/event/preparing-for-childbirth-one-day-memorial-hospital-2026/2026-09-20/",
    "https://www.beaconhealthsystem.org/event/virtual-preparing-for-breastfeeding-success-memorial-hospital-2/2026-10-13/"
  ],
  "description": "Single event page opening with a paragraph intro, event date/time/venue details panel and related event cards",
  "blocks": [
    {
      "name": "alert-banner",
      "instances": [
        "section.header-notice"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2026-11/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2026/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-2/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-3/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-4/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-5/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-6/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026-10/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026-11/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026-12/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-10/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-11/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-2/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-3/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-4/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-5/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-6/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-7/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-8/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-9/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/breasting-for-success-egh-2027/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-10/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-11/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-12/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-2/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-10/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-11/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-12/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-13/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-2/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-3/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-4/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-6/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-7/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-8/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-9/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2026-6/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2026/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-2/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-3/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-4/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-5/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1day-class-egh-2027/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-class-egh-2027-2/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-class-egh-2027-3/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-class-egh-2027/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2026-6/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2026/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2027-2/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2027-3/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2027/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/preparing-for-childbirth-class-3-week-series-memorial-hospital-2026/2026-10-08/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/preparing-for-childbirth-one-day-memorial-hospital-2026/2026-09-20/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/event/virtual-preparing-for-breastfeeding-success-memorial-hospital-2/2026-10-13/": [
          "body > div.wrapper > div > section"
        ]
      }
    },
    {
      "name": "event-list",
      "instances": [
        "#tribe-events-content ul.tribe-related-events"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2026-11/": [
          "#post-58889 > div.tribe-events.tribe-common",
          "#post-58889 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2026/": [
          "#post-58731 > div.tribe-events.tribe-common",
          "#post-58731 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-2/": [
          "#post-61553 > div.tribe-events.tribe-common"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-3/": [
          "#post-61555 > div.tribe-events.tribe-common"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-4/": [
          "#post-61557 > div.tribe-events.tribe-common"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-5/": [
          "#post-61559 > div.tribe-events.tribe-common"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-6/": [
          "#post-61561 > div.tribe-events.tribe-common",
          "#post-61561 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027/": [
          "#post-61550 > div.tribe-events.tribe-common",
          "#post-61550 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026-10/": [
          "#post-58885 > div.tribe-events.tribe-common",
          "#post-58885 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026-11/": [
          "#post-58891 > div.tribe-events.tribe-common",
          "#post-58891 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026-12/": [
          "#post-58900 > div.tribe-events.tribe-common",
          "#post-58900 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026/": [
          "#post-58725 > div.tribe-events.tribe-common",
          "#post-58725 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-10/": [
          "#post-61595 > div.tribe-events.tribe-common",
          "#post-61595 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-11/": [
          "#post-61597 > div.tribe-events.tribe-common",
          "#post-61597 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-2/": [
          "#post-61577 > div.tribe-events.tribe-common",
          "#post-61577 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-3/": [
          "#post-61579 > div.tribe-events.tribe-common",
          "#post-61579 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-4/": [
          "#post-61581 > div.tribe-events.tribe-common"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-5/": [
          "#post-61583 > div.tribe-events.tribe-common",
          "#post-61583 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-6/": [
          "#post-61585 > div.tribe-events.tribe-common",
          "#post-61585 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-7/": [
          "#post-61587 > div.tribe-events.tribe-common",
          "#post-61587 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-8/": [
          "#post-61591 > div.tribe-events.tribe-common",
          "#post-61591 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-9/": [
          "#post-61593 > div.tribe-events.tribe-common",
          "#post-61593 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027/": [
          "#post-61575 > div.tribe-events.tribe-common",
          "#post-61575 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/breasting-for-success-egh-2027/": [
          "#post-61589 > div.tribe-events.tribe-common",
          "#post-61589 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-10/": [
          "#post-58887 > div.tribe-events.tribe-common",
          "#post-58887 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-11/": [
          "#post-58893 > div.tribe-events.tribe-common",
          "#post-58893 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-12/": [
          "#post-58897 > div.tribe-events.tribe-common",
          "#post-58897 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-2/": [
          "#post-58723 > div.tribe-events.tribe-common",
          "#post-58723 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-10/": [
          "#post-61630 > div.tribe-events.tribe-common",
          "#post-61630 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-11/": [
          "#post-61632 > div.tribe-events.tribe-common",
          "#post-61632 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-12/": [
          "#post-61634 > div.tribe-events.tribe-common",
          "#post-61634 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-13/": [
          "#post-61636 > div.tribe-events.tribe-common",
          "#post-61636 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-2/": [
          "#post-61613 > div.tribe-events.tribe-common",
          "#post-61613 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-3/": [
          "#post-61615 > div.tribe-events.tribe-common",
          "#post-61615 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-4/": [
          "#post-61617 > div.tribe-events.tribe-common",
          "#post-61617 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-6/": [
          "#post-61622 > div.tribe-events.tribe-common",
          "#post-61622 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-7/": [
          "#post-61624 > div.tribe-events.tribe-common",
          "#post-61624 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-8/": [
          "#post-61626 > div.tribe-events.tribe-common",
          "#post-61626 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-9/": [
          "#post-61628 > div.tribe-events.tribe-common",
          "#post-61628 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027/": [
          "#post-61611 > div.tribe-events.tribe-common",
          "#post-61611 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2026-6/": [
          "#post-58883 > div.tribe-events.tribe-common",
          "#post-58883 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2026/": [
          "#post-58727 > div.tribe-events.tribe-common",
          "#post-58727 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-2/": [
          "#post-61565 > div.tribe-events.tribe-common"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-3/": [
          "#post-61567 > div.tribe-events.tribe-common",
          "#post-61567 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-4/": [
          "#post-61571 > div.tribe-events.tribe-common",
          "#post-61571 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-5/": [
          "#post-61573 > div.tribe-events.tribe-common",
          "#post-61573 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027/": [
          "#post-61563 > div.tribe-events.tribe-common",
          "#post-61563 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1day-class-egh-2027/": [
          "#post-61569 > div.tribe-events.tribe-common",
          "#post-61569 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-class-egh-2027-2/": [
          "#post-61607 > div.tribe-events.tribe-common",
          "#post-61607 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-class-egh-2027-3/": [
          "#post-61609 > div.tribe-events.tribe-common",
          "#post-61609 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-class-egh-2027/": [
          "#post-61605 > div.tribe-events.tribe-common",
          "#post-61605 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2026-6/": [
          "#post-58895 > div.tribe-events.tribe-common",
          "#post-58895 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2026/": [
          "#post-58729 > div.tribe-events.tribe-common",
          "#post-58729 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2027-2/": [
          "#post-61601 > div.tribe-events.tribe-common",
          "#post-61601 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2027-3/": [
          "#post-61603 > div.tribe-events.tribe-common",
          "#post-61603 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2027/": [
          "#post-61599 > div.tribe-events.tribe-common",
          "#post-61599 > ul"
        ],
        "https://www.beaconhealthsystem.org/event/preparing-for-childbirth-class-3-week-series-memorial-hospital-2026/2026-10-08/": [
          "#post-10000318 > div.tribe-events.tribe-common"
        ],
        "https://www.beaconhealthsystem.org/event/preparing-for-childbirth-one-day-memorial-hospital-2026/2026-09-20/": [
          "#post-10000315 > div.tribe-events.tribe-common"
        ],
        "https://www.beaconhealthsystem.org/event/virtual-preparing-for-breastfeeding-success-memorial-hospital-2/2026-10-13/": [
          "#post-10000322 > div.tribe-events.tribe-common",
          "#post-10000322 > ul"
        ]
      }
    },
    {
      "name": "event-details",
      "instances": [
        "#tribe-events-content div.tribe-events-event-meta"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2026-11/": [
          "#post-58889 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2026/": [
          "#post-58731 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-2/": [
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-3/": [
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-4/": [
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-5/": [
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-6/": [
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027/": [
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026-10/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#post-58885 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026-11/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#post-58891 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026-12/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#post-58900 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#post-58725 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-10/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-11/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-2/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-3/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-4/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-5/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-6/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-7/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-8/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-9/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/breasting-for-success-egh-2027/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-10/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#post-58887 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-11/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#post-58893 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-12/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#post-58897 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-2/": [
          "#post-58723 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-10/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-11/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-12/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-13/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-2/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-3/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-4/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-6/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-7/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-8/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-9/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2026-6/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#post-58883 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2026/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#post-58727 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-2/": [
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-3/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-4/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-5/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027/": [
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1day-class-egh-2027/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-class-egh-2027-2/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-class-egh-2027-3/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-class-egh-2027/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2026-6/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#post-58895 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2026/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#post-58729 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2027-2/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2027-3/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2027/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/preparing-for-childbirth-class-3-week-series-memorial-hospital-2026/2026-10-08/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#post-10000318 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix",
          "#post-10000318 > div.tribe-events-single-section.tribe-events-event-meta.secondary.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/preparing-for-childbirth-one-day-memorial-hospital-2026/2026-09-20/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#post-10000315 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix",
          "#post-10000315 > div.tribe-events-single-section.tribe-events-event-meta.secondary.tribe-clearfix",
          "#tribe-events-footer"
        ],
        "https://www.beaconhealthsystem.org/event/virtual-preparing-for-breastfeeding-success-memorial-hospital-2/2026-10-13/": [
          "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
          "#post-10000322 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix",
          "#tribe-events-footer"
        ]
      }
    },
    {
      "name": "cards-teaser",
      "instances": [
        "div.be-related-link-container"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2026-11/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2026/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-2/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-3/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-4/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-5/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-6/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026-10/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026-11/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026-12/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-10/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-11/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-2/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-3/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-4/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-5/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-6/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-7/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-8/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-9/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/breasting-for-success-egh-2027/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-10/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-11/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-12/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-2/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-10/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-11/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-12/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-13/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-2/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-3/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-4/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-6/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-7/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-8/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-9/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2026-6/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2026/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-2/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-3/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-4/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-5/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1day-class-egh-2027/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-class-egh-2027-2/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-class-egh-2027-3/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-class-egh-2027/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2026-6/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2026/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2027-2/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2027-3/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2027/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/preparing-for-childbirth-class-3-week-series-memorial-hospital-2026/2026-10-08/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/preparing-for-childbirth-one-day-memorial-hospital-2026/2026-09-20/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/event/virtual-preparing-for-breastfeeding-success-memorial-hospital-2/2026-10-13/": [
          "body > div.wrapper > div > div > div > div > div > div.be-related-link-container"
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
      "id": "event",
      "name": "single event",
      "selector": [
        "#tribe-events-content.tribe-events-single",
        "#tribe-events-pg-template"
      ],
      "style": null,
      "blocks": [
        "event-details",
        "event-list"
      ],
      "defaultContent": [
        "#tribe-events-content > p",
        "#tribe-events-content > h1",
        "#tribe-events-content > div.tribe-events-schedule.tribe-clearfix",
        "#post-58889 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-58889 > h2",
        "body > div.wrapper > div > div > div > div > div > div.be-block-header",
        "#post-58731 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-58731 > h2",
        "#post-61553 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61553 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61553 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61555 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61555 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61555 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61557 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61557 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61557 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61559 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61559 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61559 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61561 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61561 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61561 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61561 > h2",
        "#post-61550 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61550 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61550 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61550 > h2",
        "#post-58885 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-58885 > h2",
        "#post-58891 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-58891 > h2",
        "#post-58900 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-58900 > h2",
        "#post-58725 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-58725 > h2",
        "#post-61595 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61595 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61595 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61595 > h2",
        "#post-61597 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61597 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61597 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61597 > h2",
        "#post-61577 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61577 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61577 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61577 > h2",
        "#post-61579 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61579 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61579 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61579 > h2",
        "#post-61581 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61581 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61581 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61583 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61583 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61583 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61583 > h2",
        "#post-61585 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61585 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61585 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61585 > h2",
        "#post-61587 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61587 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61587 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61587 > h2",
        "#post-61591 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61591 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61591 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61591 > h2",
        "#post-61593 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61593 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61593 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61593 > h2",
        "#post-61575 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61575 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61575 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61575 > h2",
        "#post-61589 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61589 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61589 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61589 > h2",
        "#post-58887 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-58887 > h2",
        "#post-58893 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-58893 > h2",
        "#post-58897 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-58897 > h2",
        "#post-58723 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-58723 > h2",
        "#post-61630 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61630 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61630 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61630 > h2",
        "#post-61632 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61632 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61632 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61632 > h2",
        "#post-61634 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61634 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61634 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61634 > h2",
        "#post-61636 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61636 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61636 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61636 > h2",
        "#post-61613 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61613 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61613 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61613 > h2",
        "#post-61615 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61615 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61615 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61615 > h2",
        "#post-61617 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61617 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61617 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61617 > h2",
        "#post-61622 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61622 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61622 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61622 > h2",
        "#post-61624 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61624 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61624 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61624 > h2",
        "#post-61626 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61626 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61626 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61626 > h2",
        "#post-61628 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61628 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61628 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61628 > h2",
        "#post-61611 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61611 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61611 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61611 > h2",
        "#post-58883 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-58883 > h2",
        "#post-58727 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-58727 > h2",
        "#post-61565 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61565 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61565 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61567 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61567 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61567 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61567 > h2",
        "#post-61571 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61571 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61571 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61571 > h2",
        "#post-61573 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61573 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61573 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61573 > h2",
        "#post-61563 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61563 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61563 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61563 > h2",
        "#post-61569 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61569 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61569 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61569 > h2",
        "#post-61607 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61607 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61607 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61607 > h2",
        "#post-61609 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61609 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61609 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61609 > h2",
        "#post-61605 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61605 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61605 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61605 > h2",
        "#tribe-events-content > div.tribe-events-series-relationship-single-marker.tribe-common",
        "#post-58895 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-58895 > h2",
        "#post-58729 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-58729 > h2",
        "#post-61601 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61601 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61601 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61601 > h2",
        "#post-61603 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61603 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61603 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61603 > h2",
        "#post-61599 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-61599 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > h2",
        "#post-61599 > div.tribe-events-single-section.tribe-events-event-meta.primary.tribe-clearfix > div > ul",
        "#post-61599 > h2",
        "#post-10000318 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-10000315 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-10000322 > div.tribe-events-single-event-description.tribe-events-content",
        "#post-10000322 > h2",
        "#tribe-events-content > div.tribe-events-notices"
      ]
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
    "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2026-11/": [
      "div.gm-style > div:nth-child(3)",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2026/": [
      "div.gm-style > div:nth-child(3)",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-2/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-3/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-4/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-5/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027-6/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/breastfeeding-and-returning-to-work-or-school-egh-2027/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026-10/": [
      "div.gm-style > div:nth-child(3)",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026-11/": [
      "div.gm-style > div:nth-child(3)",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026-12/": [
      "div.gm-style > div:nth-child(3)",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2026/": [
      "div.gm-style > div:nth-child(3)",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-10/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-11/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-2/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-3/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-4/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-5/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-6/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-7/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-8/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027-9/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/breastfeeding-for-success-egh-2027/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/breasting-for-success-egh-2027/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-10/": [
      "div.gm-style > div:nth-child(3)",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-11/": [
      "div.gm-style > div:nth-child(3)",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-12/": [
      "div.gm-style > div:nth-child(3)",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2026-2/": [
      "div.gm-style > div:nth-child(3)",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-10/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-11/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-12/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-13/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-2/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-3/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-4/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-6/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-7/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-8/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027-9/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/newborn-safety-cpr-egh-2027/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2026-6/": [
      "div.gm-style > div:nth-child(3)",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2026/": [
      "div.gm-style > div:nth-child(3)",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-2/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-3/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-4/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027-5/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1-day-class-egh-2027/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-1day-class-egh-2027/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-class-egh-2027-2/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-class-egh-2027-3/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-class-egh-2027/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2026-6/": [
      "div.gm-style > div:nth-child(3)",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2026/": [
      "div.gm-style > div:nth-child(3)",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2027-2/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2027-3/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/prep-for-childbirth-2-week-series-egh-2027/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/preparing-for-childbirth-class-3-week-series-memorial-hospital-2026/2026-10-08/": [
      "div.gm-style > div:nth-child(3)",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/preparing-for-childbirth-one-day-memorial-hospital-2026/2026-09-20/": [
      "div.gm-style > div:nth-child(3)",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/event/virtual-preparing-for-breastfeeding-success-memorial-hospital-2/2026-10-13/": [
      "div.geo-modal"
    ]
  }
};

const parsers = {
  'alert-banner': alertBannerParser,
  'event-list': eventListParser,
  'event-details': eventDetailsParser,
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
