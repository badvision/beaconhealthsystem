/* eslint-disable */
/* global WebImporter */

import alertBannerParser from './parsers/alert-banner.js';
import breadcrumbsParser from './parsers/breadcrumbs.js';
import columnsMediaParser from './parsers/columns-media.js';
import cardsTeaserParser from './parsers/cards-teaser.js';
import cardsProviderParser from './parsers/cards-provider.js';
import accordionFaqParser from './parsers/accordion-faq.js';
import articleListParser from './parsers/article-list.js';
import locationCardsParser from './parsers/location-cards.js';
import embedVideoParser from './parsers/embed-video.js';
import columnsFeatureParser from './parsers/columns-feature.js';
import cardsIconParser from './parsers/cards-icon.js';
import libraryIndexParser from './parsers/library-index.js';
import heroBannerParser from './parsers/hero-banner.js';
import eventListParser from './parsers/event-list.js';
import azIndexParser from './parsers/az-index.js';
import urgentCareQueueParser from './parsers/urgent-care-queue.js';
import columnsTilesParser from './parsers/columns-tiles.js';
import beaconButtonsTransformer from './transformers/beacon-buttons.js';
import beaconCleanupTransformer from './transformers/beacon-cleanup.js';
import beaconEventsTransformer from './transformers/beacon-events.js';
import beaconLinksTransformer from './transformers/beacon-links.js';
import beaconNewsTransformer from './transformers/beacon-news.js';
import beaconSectionsTransformer from './transformers/beacon-sections.js';
import beaconWiringTransformer from './transformers/beacon-wiring.js';
import { limitPath } from './links/rewrite.js';

const PAGE_TEMPLATE = {
  "name": "content-page",
  "urls": [
    "https://www.beaconhealthsystem.org/a-leader-in-complete-heart-care/",
    "https://www.beaconhealthsystem.org/accolades/",
    "https://www.beaconhealthsystem.org/anticoagulation-clinic/",
    "https://www.beaconhealthsystem.org/beacon-careers/",
    "https://www.beaconhealthsystem.org/beacon-otolaryngology-audiology-care/",
    "https://www.beaconhealthsystem.org/cardiologists-2/",
    "https://www.beaconhealthsystem.org/community/",
    "https://www.beaconhealthsystem.org/conditions-and-education/",
    "https://www.beaconhealthsystem.org/diagnostic-online-scheduling/",
    "https://www.beaconhealthsystem.org/electrophysiologist/",
    "https://www.beaconhealthsystem.org/employers/",
    "https://www.beaconhealthsystem.org/eosedge/",
    "https://www.beaconhealthsystem.org/es/libreria/articulos/",
    "https://www.beaconhealthsystem.org/es/libreria/enfermedades-y-condiciones/",
    "https://www.beaconhealthsystem.org/es/libreria/preguntas-frecuentes/",
    "https://www.beaconhealthsystem.org/es/libreria/primeros-auxilios/",
    "https://www.beaconhealthsystem.org/es/libreria/pruebas-y-procedimientos/",
    "https://www.beaconhealthsystem.org/es/libreria/recetas/",
    "https://www.beaconhealthsystem.org/es/libreria/sintomas/",
    "https://www.beaconhealthsystem.org/flu-symptoms/",
    "https://www.beaconhealthsystem.org/heart-failure-team/",
    "https://www.beaconhealthsystem.org/heart-surgeons-2/",
    "https://www.beaconhealthsystem.org/internal-medicine/",
    "https://www.beaconhealthsystem.org/interventional-radiology-education-and-resources/",
    "https://www.beaconhealthsystem.org/left-atrial-appendage-closure-is-it-right-for-me/",
    "https://www.beaconhealthsystem.org/library/articles/",
    "https://www.beaconhealthsystem.org/library/diseases-and-conditions/",
    "https://www.beaconhealthsystem.org/library/faqs/",
    "https://www.beaconhealthsystem.org/library/first-aid/",
    "https://www.beaconhealthsystem.org/library/recipes/",
    "https://www.beaconhealthsystem.org/library/symptoms/",
    "https://www.beaconhealthsystem.org/library/tests-and-procedures/",
    "https://www.beaconhealthsystem.org/manage-your-care/",
    "https://www.beaconhealthsystem.org/media-center/",
    "https://www.beaconhealthsystem.org/mitral-and-tricuspid-valve-clips/",
    "https://www.beaconhealthsystem.org/monarch-robotic-bronchoscopy/",
    "https://www.beaconhealthsystem.org/news-archive/",
    "https://www.beaconhealthsystem.org/pain-management/",
    "https://www.beaconhealthsystem.org/pediatrics/",
    "https://www.beaconhealthsystem.org/preventive-screenings/",
    "https://www.beaconhealthsystem.org/procedures-and-services/",
    "https://www.beaconhealthsystem.org/providers-and-quality/",
    "https://www.beaconhealthsystem.org/rheumatology/",
    "https://www.beaconhealthsystem.org/series/prep-for-childbirth-2-week-series-egh-2024-6/",
    "https://www.beaconhealthsystem.org/series/preparing-for-childbirth-class-3-week-series-memorial-hospital-2026/",
    "https://www.beaconhealthsystem.org/series/preparing-for-childbirth-one-day-memorial-hospital-2026/",
    "https://www.beaconhealthsystem.org/series/preparing-for-childbirth-weeknight-memorial-hospital-2023/",
    "https://www.beaconhealthsystem.org/series/virtual-preparing-for-breastfeeding-success-memorial-hospital/",
    "https://www.beaconhealthsystem.org/services/",
    "https://www.beaconhealthsystem.org/stroke-care/",
    "https://www.beaconhealthsystem.org/stroke-specialists/",
    "https://www.beaconhealthsystem.org/transcatheter-aortic-valve-replacement/",
    "https://www.beaconhealthsystem.org/urgent-care/",
    "https://www.beaconhealthsystem.org/vascular-education-and-resources/",
    "https://www.beaconhealthsystem.org/vascular-interventional-radiologists/",
    "https://www.beaconhealthsystem.org/vascular-surgeons/",
    "https://www.beaconhealthsystem.org/about-us/",
    "https://www.beaconhealthsystem.org/administrative-fellowship-program/",
    "https://www.beaconhealthsystem.org/bright-future-associates/",
    "https://www.beaconhealthsystem.org/life-stage-lifestyle/",
    "https://www.beaconhealthsystem.org/serving-patients-from-plymouth-indiana/",
    "https://www.beaconhealthsystem.org/sue/"
  ],
  "description": "Full-width content page opening with a heading or photo and long-form body text, no sidebar",
  "blocks": [
    {
      "name": "alert-banner",
      "instances": [
        "section.header-notice"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/a-leader-in-complete-heart-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/accolades/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/anticoagulation-clinic/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/beacon-careers/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/beacon-otolaryngology-audiology-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/cardiologists-2/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/community/": [
          "body > div.wrapper > div > section",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1635347490584",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.vc_custom_1634674640505",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1634225564262 > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1635347655715",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1650308375007",
          "#wpb-content-root > div:nth-child(4) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1634671387513"
        ],
        "https://www.beaconhealthsystem.org/conditions-and-education/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/diagnostic-online-scheduling/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/electrophysiologist/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/employers/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/eosedge/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/articulos/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/enfermedades-y-condiciones/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/preguntas-frecuentes/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/primeros-auxilios/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/pruebas-y-procedimientos/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/recetas/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/sintomas/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/flu-symptoms/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/heart-failure-team/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/heart-surgeons-2/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/internal-medicine/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/interventional-radiology-education-and-resources/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/left-atrial-appendage-closure-is-it-right-for-me/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/library/articles/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/library/diseases-and-conditions/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/library/faqs/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/library/first-aid/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/library/recipes/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/library/symptoms/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/library/tests-and-procedures/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/manage-your-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/media-center/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/mitral-and-tricuspid-valve-clips/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/monarch-robotic-bronchoscopy/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/news-archive/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/pain-management/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/pediatrics/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/preventive-screenings/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/procedures-and-services/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/providers-and-quality/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/rheumatology/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/series/prep-for-childbirth-2-week-series-egh-2024-6/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/series/preparing-for-childbirth-class-3-week-series-memorial-hospital-2026/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/series/preparing-for-childbirth-one-day-memorial-hospital-2026/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/series/preparing-for-childbirth-weeknight-memorial-hospital-2023/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/series/virtual-preparing-for-breastfeeding-success-memorial-hospital/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/services/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/stroke-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/stroke-specialists/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/transcatheter-aortic-valve-replacement/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/urgent-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/vascular-education-and-resources/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/vascular-interventional-radiologists/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/vascular-surgeons/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/about-us/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/administrative-fellowship-program/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/bright-future-associates/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/life-stage-lifestyle/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/serving-patients-from-plymouth-indiana/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/sue/": [
          "body > div.wrapper > div.wrapper_inner > section"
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
        "https://www.beaconhealthsystem.org/a-leader-in-complete-heart-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/accolades/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/anticoagulation-clinic/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/beacon-careers/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/beacon-otolaryngology-audiology-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/cardiologists-2/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/community/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/conditions-and-education/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/diagnostic-online-scheduling/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/electrophysiologist/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/employers/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/eosedge/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/articulos/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.beacon_breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/enfermedades-y-condiciones/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.beacon_breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/preguntas-frecuentes/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.beacon_breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/primeros-auxilios/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.beacon_breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/pruebas-y-procedimientos/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.beacon_breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/recetas/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.beacon_breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/sintomas/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.beacon_breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/flu-symptoms/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/heart-failure-team/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/heart-surgeons-2/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/internal-medicine/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/interventional-radiology-education-and-resources/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/left-atrial-appendage-closure-is-it-right-for-me/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/library/articles/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.beacon_breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/library/diseases-and-conditions/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.beacon_breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/library/faqs/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.beacon_breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/library/first-aid/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.beacon_breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/library/recipes/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.beacon_breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/library/symptoms/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.beacon_breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/library/tests-and-procedures/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.beacon_breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/manage-your-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/media-center/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/mitral-and-tricuspid-valve-clips/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/monarch-robotic-bronchoscopy/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/pain-management/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/pediatrics/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/preventive-screenings/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/procedures-and-services/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/providers-and-quality/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/rheumatology/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/series/prep-for-childbirth-2-week-series-egh-2024-6/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/series/preparing-for-childbirth-class-3-week-series-memorial-hospital-2026/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/series/preparing-for-childbirth-one-day-memorial-hospital-2026/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/series/preparing-for-childbirth-weeknight-memorial-hospital-2023/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/series/virtual-preparing-for-breastfeeding-success-memorial-hospital/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/stroke-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/stroke-specialists/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/transcatheter-aortic-valve-replacement/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/urgent-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/vascular-education-and-resources/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/vascular-interventional-radiologists/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/vascular-surgeons/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/about-us/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/administrative-fellowship-program/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/bright-future-associates/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/life-stage-lifestyle/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.beacon_breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/serving-patients-from-plymouth-indiana/": [
          "#breadcrumbs",
          "#wpb-content-root > div > div > div > div > div > div:nth-child(1)"
        ],
        "https://www.beaconhealthsystem.org/sue/": [
          "#breadcrumbs",
          "#wpb-content-root > div > div.full_section_inner.clearfix"
        ]
      }
    },
    {
      "name": "columns-media",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/a-leader-in-complete-heart-care/": [
          "#wpb-content-root > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(4)",
          "#wpb-content-root > div:nth-child(6)",
          "#wpb-content-root > div:nth-child(7)"
        ],
        "https://www.beaconhealthsystem.org/beacon-otolaryngology-audiology-care/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.breadcrumb-row > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner"
        ],
        "https://www.beaconhealthsystem.org/cardiologists-2/": [
          "#wpb-content-root > div:nth-child(2)"
        ],
        "https://www.beaconhealthsystem.org/conditions-and-education/": [
          "#wpb-content-root > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(4)"
        ],
        "https://www.beaconhealthsystem.org/electrophysiologist/": [
          "#wpb-content-root > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(4)"
        ],
        "https://www.beaconhealthsystem.org/heart-failure-team/": [
          "#wpb-content-root > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(4)",
          "#wpb-content-root > div:nth-child(5)"
        ],
        "https://www.beaconhealthsystem.org/heart-surgeons-2/": [
          "#wpb-content-root > div:nth-child(2)"
        ],
        "https://www.beaconhealthsystem.org/internal-medicine/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-purple"
        ],
        "https://www.beaconhealthsystem.org/manage-your-care/": [
          "#wpb-content-root > div:nth-child(4)"
        ],
        "https://www.beaconhealthsystem.org/pain-management/": [
          "#wpb-content-root > div:nth-child(2)"
        ],
        "https://www.beaconhealthsystem.org/pediatrics/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-berry"
        ],
        "https://www.beaconhealthsystem.org/preventive-screenings/": [
          "#wpb-content-root > div:nth-child(2)"
        ],
        "https://www.beaconhealthsystem.org/procedures-and-services/": [
          "#wpb-content-root > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(4)",
          "#wpb-content-root > div:nth-child(6)"
        ],
        "https://www.beaconhealthsystem.org/providers-and-quality/": [
          "#wpb-content-root > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(4)",
          "#wpb-content-root > div:nth-child(6)",
          "#wpb-content-root > div:nth-child(8)",
          "#wpb-content-root > div:nth-child(10)"
        ],
        "https://www.beaconhealthsystem.org/stroke-care/": [
          "#wpb-content-root > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(4)",
          "#wpb-content-root > div:nth-child(5)",
          "#wpb-content-root > div:nth-child(7)"
        ],
        "https://www.beaconhealthsystem.org/stroke-specialists/": [
          "#wpb-content-root > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(4)"
        ],
        "https://www.beaconhealthsystem.org/urgent-care/": [
          "#medpoint-online-section"
        ],
        "https://www.beaconhealthsystem.org/vascular-interventional-radiologists/": [
          "#wpb-content-root > div:nth-child(2)"
        ],
        "https://www.beaconhealthsystem.org/vascular-surgeons/": [
          "#wpb-content-root > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(4)"
        ],
        "https://www.beaconhealthsystem.org/about-us/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1611349837416"
        ],
        "https://www.beaconhealthsystem.org/administrative-fellowship-program/": [
          "#wpb-content-root > div:nth-child(6) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner"
        ],
        "https://www.beaconhealthsystem.org/sue/": [
          "#wpb-content-root > div > div:nth-of-type(2)",
          "#inspire-row-background"
        ]
      }
    },
    {
      "name": "cards-teaser",
      "instances": [
        "div.be-related-link-container"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/a-leader-in-complete-heart-care/": [
          "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/accolades/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/anticoagulation-clinic/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/beacon-careers/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/beacon-otolaryngology-audiology-care/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1618829171340 > div > div > div > div > div:nth-child(3) > div > div",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/cardiologists-2/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/community/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/conditions-and-education/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/diagnostic-online-scheduling/": [
          "#wpb-content-root > div:nth-child(3)",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/electrophysiologist/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/employers/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/eosedge/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/articulos/": [
          "body > div.wrapper > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/enfermedades-y-condiciones/": [
          "body > div.wrapper > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/preguntas-frecuentes/": [
          "body > div.wrapper > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/primeros-auxilios/": [
          "body > div.wrapper > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/pruebas-y-procedimientos/": [
          "body > div.wrapper > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/recetas/": [
          "body > div.wrapper > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/sintomas/": [
          "body > div.wrapper > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/flu-symptoms/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/heart-failure-team/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/heart-surgeons-2/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/internal-medicine/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/interventional-radiology-education-and-resources/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/left-atrial-appendage-closure-is-it-right-for-me/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/library/articles/": [
          "body > div.wrapper > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/library/diseases-and-conditions/": [
          "body > div.wrapper > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/library/faqs/": [
          "body > div.wrapper > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/library/first-aid/": [
          "body > div.wrapper > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/library/recipes/": [
          "body > div.wrapper > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/library/symptoms/": [
          "body > div.wrapper > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/library/tests-and-procedures/": [
          "body > div.wrapper > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/manage-your-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/media-center/": [
          "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/mitral-and-tricuspid-valve-clips/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/monarch-robotic-bronchoscopy/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/news-archive/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/pain-management/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/pediatrics/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/preventive-screenings/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/procedures-and-services/": [
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div > div > div > div",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/providers-and-quality/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/rheumatology/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/series/prep-for-childbirth-2-week-series-egh-2024-6/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/series/preparing-for-childbirth-class-3-week-series-memorial-hospital-2026/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/series/preparing-for-childbirth-one-day-memorial-hospital-2026/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/series/preparing-for-childbirth-weeknight-memorial-hospital-2023/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/series/virtual-preparing-for-breastfeeding-success-memorial-hospital/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/services/": [
          "#yext-service-cards > div.featured-services > div",
          "#yext-results",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/stroke-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/stroke-specialists/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/transcatheter-aortic-valve-replacement/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/vascular-education-and-resources/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/vascular-interventional-radiologists/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/vascular-surgeons/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/about-us/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/administrative-fellowship-program/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/bright-future-associates/": [
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/life-stage-lifestyle/": [
          "body > div.wrapper > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/serving-patients-from-plymouth-indiana/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/sue/": [
          "body > div.wrapper > div.wrapper_inner > div > div > div.full_width > div.be-ix-link-block > div > div.be-related-link-container"
        ]
      }
    },
    {
      "name": "cards-provider",
      "instances": [
        "#yext-provider-cards > div.providers-slider"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/a-leader-in-complete-heart-care/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/beacon-otolaryngology-audiology-care/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/cardiologists-2/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/electrophysiologist/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/eosedge/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/heart-surgeons-2/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/internal-medicine/": [
          "#yext-provider-cards > div.providers-title",
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/left-atrial-appendage-closure-is-it-right-for-me/": [
          "#yext-provider-cards > div.providers-title",
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/mitral-and-tricuspid-valve-clips/": [
          "#yext-provider-cards > div.providers-title",
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted > div"
        ],
        "https://www.beaconhealthsystem.org/monarch-robotic-bronchoscopy/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted > div"
        ],
        "https://www.beaconhealthsystem.org/pain-management/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted > div"
        ],
        "https://www.beaconhealthsystem.org/pediatrics/": [
          "#yext-provider-cards > div.providers-title",
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/rheumatology/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted > div"
        ],
        "https://www.beaconhealthsystem.org/stroke-care/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/stroke-specialists/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/transcatheter-aortic-valve-replacement/": [
          "#yext-provider-cards > div.providers-title",
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted > div"
        ],
        "https://www.beaconhealthsystem.org/vascular-interventional-radiologists/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/vascular-surgeons/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/serving-patients-from-plymouth-indiana/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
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
        "https://www.beaconhealthsystem.org/a-leader-in-complete-heart-care/": [
          "#wpb-content-root > div:nth-child(10) > div > div > div > div > div.q_accordion_holder.clearfix.wpb_content_element.accordion.without_icon.not-column-inherit.ui-accordion.ui-widget.ui-helper-reset"
        ],
        "https://www.beaconhealthsystem.org/eosedge/": [
          "#yext-faq > div > div.yext-question-container.FAQ-498",
          "#yext-faq > div > div.yext-question-container.FAQ-496",
          "#yext-faq > div > div.yext-question-container.FAQ-497",
          "#yext-faq > div > div.yext-question-container.FAQ-495"
        ],
        "https://www.beaconhealthsystem.org/left-atrial-appendage-closure-is-it-right-for-me/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.section-beacon-light-gray"
        ],
        "https://www.beaconhealthsystem.org/manage-your-care/": [
          "#faq-section > div:nth-child(3)",
          "#faq-section > div:nth-child(4)",
          "#faq-section > div:nth-child(5)",
          "#faq-section > div:nth-child(7)",
          "#faq-section > div:nth-child(8)",
          "#faq-section > div:nth-child(10)",
          "#faq-section > div:nth-child(12)",
          "#faq-section > div:nth-child(13)",
          "#faq-section > div:nth-child(14)",
          "#faq-section > div:nth-child(15)",
          "#faq-section > div:nth-child(16)",
          "#faq-section > div:nth-child(18)",
          "#faq-section > div:nth-child(19)",
          "#faq-section > div:nth-child(20)",
          "#faq-section > div:nth-child(22)",
          "#faq-section > div:nth-child(23)",
          "#faq-section > div:nth-child(24)"
        ],
        "https://www.beaconhealthsystem.org/mitral-and-tricuspid-valve-clips/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.section-beacon-light-gray"
        ],
        "https://www.beaconhealthsystem.org/monarch-robotic-bronchoscopy/": [
          "#yext-faq > div > div.yext-question-container.FAQ-266",
          "#yext-faq > div > div.yext-question-container.FAQ-263",
          "#yext-faq > div > div.yext-question-container.FAQ-265",
          "#yext-faq > div > div.yext-question-container.FAQ-262",
          "#yext-faq > div > div.yext-question-container.FAQ-264",
          "#yext-faq > div > div.yext-question-container.FAQ-260",
          "#yext-faq > div > div.yext-question-container.FAQ-259",
          "#yext-faq > div > div.yext-question-container.FAQ-261"
        ],
        "https://www.beaconhealthsystem.org/preventive-screenings/": [
          "#wpb-content-root > div:nth-child(6) > div > div > div > div > div.q_accordion_holder.clearfix.wpb_content_element.accordion.without_icon.not-column-inherit.ui-accordion.ui-widget.ui-helper-reset"
        ],
        "https://www.beaconhealthsystem.org/urgent-care/": [
          "#yext-faq > div > div.yext-question-container.FAQ-319",
          "#yext-faq > div > div.yext-question-container.FAQ-245",
          "#yext-faq > div > div.yext-question-container.FAQ-240",
          "#yext-faq > div > div.yext-question-container.FAQ-241",
          "#yext-faq > div > div.yext-question-container.FAQ-482"
        ]
      }
    },
    {
      "name": "article-list",
      "instances": [
        "div.inspiring-stories-container > div",
        "div.latest_post_holder",
        "div.qode-blog-carousel-titled > div.qode-bct-posts-holder",
        "div.blog_holder.masonry"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/a-leader-in-complete-heart-care/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/accolades/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/anticoagulation-clinic/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/beacon-careers/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/beacon-otolaryngology-audiology-care/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/cardiologists-2/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/community/": [
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.vc_custom_1634223025837",
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/conditions-and-education/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/diagnostic-online-scheduling/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/electrophysiologist/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/employers/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/eosedge/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/flu-symptoms/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/heart-failure-team/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/heart-surgeons-2/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/internal-medicine/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/interventional-radiology-education-and-resources/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/left-atrial-appendage-closure-is-it-right-for-me/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/media-center/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/mitral-and-tricuspid-valve-clips/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/monarch-robotic-bronchoscopy/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/news-archive/": [
          "body > div.wrapper > div > div > div > div.container > div > div.blog_holder.masonry.blog_masonry_date_in_image.masonry_pagination",
          "body > div.wrapper > div > div > div > div.container > div > div.pagination"
        ],
        "https://www.beaconhealthsystem.org/pain-management/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/pediatrics/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/preventive-screenings/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/procedures-and-services/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/providers-and-quality/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/rheumatology/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/series/prep-for-childbirth-2-week-series-egh-2024-6/": [
          "body > div.wrapper > div > div > div > div.container > div > div > div > div"
        ],
        "https://www.beaconhealthsystem.org/series/preparing-for-childbirth-class-3-week-series-memorial-hospital-2026/": [
          "body > div.wrapper > div > div > div > div.container > div > div > div > div"
        ],
        "https://www.beaconhealthsystem.org/series/preparing-for-childbirth-one-day-memorial-hospital-2026/": [
          "body > div.wrapper > div > div > div > div.container > div > div > div > div"
        ],
        "https://www.beaconhealthsystem.org/series/preparing-for-childbirth-weeknight-memorial-hospital-2023/": [
          "body > div.wrapper > div > div > div > div.container > div > div > div > div"
        ],
        "https://www.beaconhealthsystem.org/series/virtual-preparing-for-breastfeeding-success-memorial-hospital/": [
          "body > div.wrapper > div > div > div > div.container > div > div > div > div"
        ],
        "https://www.beaconhealthsystem.org/stroke-care/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/stroke-specialists/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/transcatheter-aortic-valve-replacement/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/urgent-care/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/vascular-education-and-resources/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/vascular-interventional-radiologists/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/vascular-surgeons/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/about-us/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/administrative-fellowship-program/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/bright-future-associates/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/serving-patients-from-plymouth-indiana/": [
          "body > div.wrapper > div > div > div > div.inspiring-stories-container > div"
        ],
        "https://www.beaconhealthsystem.org/sue/": [
          "body > div.wrapper > div.wrapper_inner > div > div > div.full_width > div.inspiring-stories-container > div"
        ]
      }
    },
    {
      "name": "location-cards",
      "instances": [
        "#yext-location-cards > div.scroller"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/anticoagulation-clinic/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/beacon-otolaryngology-audiology-care/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/internal-medicine/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/left-atrial-appendage-closure-is-it-right-for-me/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/mitral-and-tricuspid-valve-clips/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/pain-management/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/pediatrics/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/transcatheter-aortic-valve-replacement/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/urgent-care/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/serving-patients-from-plymouth-indiana/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ]
      }
    },
    {
      "name": "embed-video",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/beacon-careers/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1607103769499 > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.video-colorblock.vc_custom_1607104276620"
        ]
      }
    },
    {
      "name": "columns-feature",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/community/": [
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.vc_custom_1634222849288",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1634225564262 > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.vc_custom_1634225677530",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.vc_custom_1634670906727"
        ],
        "https://www.beaconhealthsystem.org/about-us/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1610513904557"
        ]
      }
    },
    {
      "name": "cards-icon",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/community/": [
          "#wpb-content-root > div:nth-child(4) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.vc_custom_1635347767369 > div > div"
        ]
      }
    },
    {
      "name": "library-index",
      "instances": [
        "div.mayo-inner-page div.library-main",
        "div.mayo-dynamic-cards"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/es/libreria/articulos/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index-filter-row > div > ul"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/enfermedades-y-condiciones/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index-filter-row > div > ul"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/preguntas-frecuentes/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index-filter-row > div > ul"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/primeros-auxilios/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index-filter-row > div > ul"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/pruebas-y-procedimientos/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index-filter-row > div > ul"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/recetas/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index-filter-row > div > ul"
        ],
        "https://www.beaconhealthsystem.org/es/libreria/sintomas/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index-filter-row > div > ul"
        ],
        "https://www.beaconhealthsystem.org/library/articles/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index-filter-row > div > ul"
        ],
        "https://www.beaconhealthsystem.org/library/diseases-and-conditions/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index-filter-row > div > ul"
        ],
        "https://www.beaconhealthsystem.org/library/faqs/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index-filter-row > div > ul"
        ],
        "https://www.beaconhealthsystem.org/library/first-aid/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index-filter-row > div > ul"
        ],
        "https://www.beaconhealthsystem.org/library/recipes/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index-filter-row > div > ul"
        ],
        "https://www.beaconhealthsystem.org/library/symptoms/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index-filter-row > div > ul"
        ],
        "https://www.beaconhealthsystem.org/library/tests-and-procedures/": [
          "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index-filter-row > div > ul"
        ]
      }
    },
    {
      "name": "hero-banner",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/manage-your-care/": [
          "#wpb-content-root > div:nth-child(1)"
        ],
        "https://www.beaconhealthsystem.org/about-us/": [
          "#about-hdr"
        ],
        "https://www.beaconhealthsystem.org/administrative-fellowship-program/": [
          "#about-hdr"
        ]
      }
    },
    {
      "name": "event-list",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/series/prep-for-childbirth-2-week-series-egh-2024-6/": [
          "#post-53224 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-common-c-loader__dot.tribe-common-c-loader__dot--third",
          "#post-53224 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__events-bar.tribe-events-c-events-bar.tribe-events-c-events-bar--border",
          "#post-53224 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "#post-53224 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "#post-53224 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/series/preparing-for-childbirth-class-3-week-series-memorial-hospital-2026/": [
          "#post-59425 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-common-c-loader__dot.tribe-common-c-loader__dot--third",
          "#post-59425 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__events-bar.tribe-events-c-events-bar.tribe-events-c-events-bar--border",
          "#post-59425 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "#post-59425 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "#post-59425 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/series/preparing-for-childbirth-one-day-memorial-hospital-2026/": [
          "#post-59262 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-common-c-loader__dot.tribe-common-c-loader__dot--third",
          "#post-59262 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__events-bar.tribe-events-c-events-bar.tribe-events-c-events-bar--border",
          "#post-59262 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "#post-59262 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "#post-59262 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/series/preparing-for-childbirth-weeknight-memorial-hospital-2023/": [
          "#post-52744 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-common-c-loader__dot.tribe-common-c-loader__dot--third",
          "#post-52744 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__events-bar.tribe-events-c-events-bar.tribe-events-c-events-bar--border",
          "#post-52744 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "#post-52744 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "#post-52744 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/series/virtual-preparing-for-breastfeeding-success-memorial-hospital/": [
          "#post-56636 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-common-c-loader__dot.tribe-common-c-loader__dot--third",
          "#post-56636 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__events-bar.tribe-events-c-events-bar.tribe-events-c-events-bar--border",
          "#post-56636 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "#post-56636 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "#post-56636 > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--summary.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.alignwide.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ]
      }
    },
    {
      "name": "az-index",
      "instances": [
        "#filter-by-alphabet-container"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/services/": [
          "#filter-by-alphabet-container"
        ]
      }
    },
    {
      "name": "urgent-care-queue",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/urgent-care/": [
          "#estimated-wait-times > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element"
        ]
      }
    },
    {
      "name": "columns-tiles",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/about-us/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-tiles.vc_custom_1611412306615"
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
      "id": "services-intro",
      "name": "services page header",
      "selector": [
        "div.services-page-patient-header"
      ],
      "style": "pale-blue, split-intro",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "popular-services",
      "name": "popular services",
      "selector": [
        "#yext-service-cards > div.featured-services"
      ],
      "style": "service-cards",
      "blocks": [
        "cards-teaser"
      ],
      "defaultContent": []
    },
    {
      "id": "az-filter",
      "name": "browse services by first letter",
      "selector": [
        "#filter-by-alphabet-container"
      ],
      "style": null,
      "blocks": [
        "az-index"
      ],
      "defaultContent": []
    },
    {
      "id": "all-services",
      "name": "all services",
      "selector": [
        "#yext-service-cards > #yext-results"
      ],
      "style": "service-cards",
      "blocks": [
        "cards-teaser"
      ],
      "defaultContent": []
    },
    {
      "id": "library",
      "name": "health library hub",
      "selector": [
        "div.mayo-inner-page"
      ],
      "style": null,
      "blocks": [
        "library-index"
      ],
      "defaultContent": []
    },
    {
      "id": "series",
      "name": "event series",
      "selector": [
        "article.tribe_event_series"
      ],
      "style": null,
      "blocks": [
        "event-list"
      ],
      "defaultContent": []
    },
    {
      "id": "news-archive",
      "name": "news archive listing",
      "selector": [
        "div.blog_holder.masonry"
      ],
      "style": null,
      "blocks": [
        "article-list"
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
        "columns-feature",
        "columns-tiles",
        "cards-icon",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "embed-video",
        "event-list",
        "event-details",
        "article-list",
        "hero-banner",
        "cards-teaser",
        "urgent-care-queue",
        "alert-banner",
        "breadcrumbs",
        "library-index"
      ],
      "defaultContent": [
        "#wpb-content-root > div:nth-child(1)",
        "#wpb-content-root > div:nth-child(3)",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-child(8)",
        "#yext-provider-cards > div.providers-title",
        "#wpb-content-root > div:nth-child(10) > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "body > div.wrapper > div > div > div > div.inspiring-stories-container > h3",
        "body > div.wrapper > div > div > div > div.full_width",
        "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-block-header",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(2)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(3)",
        "#yext-location-cards > div.location-title",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1607103769499 > div > div > div > div > div:nth-child(1)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1607103769499 > div > div > div > div > div:nth-child(3)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1607103769499 > div > div > div > div > div:nth-child(4)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1607103769499 > div > div > div > div > div:nth-child(6) > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.breadcrumb-row > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1618829171340 > div > div > div > div > div.wpb_text_column.wpb_content_element > div > div > h3",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1618829171340 > div > div > div > div > div.wpb_text_column.wpb_content_element > div > div > p:nth-child(2)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1618829171340 > div > div > div > div > div.wpb_text_column.wpb_content_element > div > div > p:nth-child(3)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1618829171340 > div > div > div > div > div.wpb_text_column.wpb_content_element > div > div > ul:nth-child(4)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1618829171340 > div > div > div > div > div.wpb_text_column.wpb_content_element > div > div > p:nth-child(5)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1618829171340 > div > div > div > div > div.wpb_text_column.wpb_content_element > div > div > ul:nth-child(6)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1618829171340 > div > div > div > div > div.wpb_text_column.wpb_content_element > div > div > p:nth-child(7)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1618829171340 > div > div > div > div > div.wpb_text_column.wpb_content_element > div > div > ul:nth-child(8)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1618829171340 > div > div > div > div > div:nth-child(3) > div > h2:nth-child(1)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1618829171340 > div > div > div > div > div:nth-child(3) > div > h2:nth-child(3)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1650305708824",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div:nth-child(2) > div > h3",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1644517296193",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1634225564262 > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1634225699039",
        "#wpb-content-root > div:nth-child(4) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.vc_custom_1635347767369 > div > p",
        "#wpb-content-root > div:nth-child(4) > div > div > div > div > div.wpb_single_image.wpb_content_element.vc_align_left",
        "#wpb-content-root > div:nth-child(5)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1601300925677",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1601300857130",
        "#wpb-content-root > div > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > h1",
        "#wpb-content-root > div > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > p:nth-child(2)",
        "#wpb-content-root > div > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > h2",
        "#wpb-content-root > div > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > p:nth-child(4)",
        "#wpb-content-root > div > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > ul",
        "#wpb-content-root > div > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > div:nth-child(6)",
        "#yext-location-cards > div.scroller.slick-initialized.slick-slider > div > div > div > div.card-image",
        "#yext-location-cards > div.scroller.slick-initialized.slick-slider > div > div > div > div.card-body > h5",
        "#yext-location-cards > div.scroller.slick-initialized.slick-slider > div > div > div > div.card-body > a",
        "#yext-location-cards > div.scroller.slick-initialized.slick-slider > div > div > div > div.card-body > ul",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > h1",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index-filter-row > div > h4",
        "body > div.wrapper > div > div > div.be-ix-link-block > div > div.be-block-header",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h1",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > div",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(3)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(4)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(5)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ul",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h2",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ol",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(9)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(10)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(11)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(12)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(13)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(14)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(15)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(16)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > h2:nth-child(1)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > h2:nth-child(2)",
        "#attachment_37501",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(4)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(5)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(6)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(7)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > h2:nth-child(8)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(9)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(10)",
        "#attachment_37503",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(12)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(13)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(14)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(15)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(16)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(17)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(18)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(19)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(20)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(21)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(22)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(23)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(24)",
        "#attachment_37502",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(26)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > ol",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(28)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(29)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(30)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1568135958635 > div > div > div > div > div > div > p:nth-child(31)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1616794371230 > div > div > div > div > div:nth-child(1)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1616794371230 > div > div > div > div > div:nth-child(3)",
        "#wpb-content-root > div:nth-child(2)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-berry > div > div > div > div > div > div > div > div > div > div > div > h2",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-berry > div > div > div > div > div > div > div > div > div > div > div > ul",
        "#wpb-content-root > div:nth-child(6)",
        "#faq-section > h2",
        "#faq-section > h3:nth-child(2)",
        "#faq-section > h3:nth-child(6)",
        "#faq-section > h3:nth-child(9)",
        "#faq-section > h3:nth-child(11)",
        "#faq-section > h3:nth-child(17)",
        "#faq-section > h3:nth-child(21)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(4)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(5)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(6)",
        "#wpb-content-root > div:nth-child(4) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1652456893037",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_single_image.wpb_content_element.vc_align_center",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1793221181075",
        "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted > ul",
        "#wpb-content-root",
        "#wpb-content-root > div:nth-child(4)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1616859189947 > div > div > div > div > div:nth-child(1) > div > h2",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1616859189947 > div > div > div > div > div:nth-child(1) > div > p:nth-child(2)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1616859189947 > div > div > div > div > div:nth-child(1) > div > p:nth-child(3)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1616859189947 > div > div > div > div > div:nth-child(1) > div > ul",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1616859189947 > div > div > div > div > div:nth-child(1) > div > div",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1616859189947 > div > div > div > div > div:nth-child(4)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1616859189947 > div > div > div > div > div:nth-child(6)",
        "#screening-section",
        "#wpb-content-root > div:nth-child(6) > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div > div > div > div > div > div > h3",
        "#wpb-content-root > div:nth-child(7)",
        "#wpb-content-root > div:nth-child(9)",
        "#coordinators-section",
        "#wpb-content-root > div:nth-child(12)",
        "#post-53224 > div > div > div > h1",
        "#post-53224 > div > div > div > div.post_info",
        "body > div.wrapper > div > div > div > div.container > div > div > div > h3",
        "#post-59425 > div > div > div > h1",
        "#post-59425 > div > div > div > div.post_info",
        "#post-59262 > div > div > div > h1",
        "#post-59262 > div > div > div > div.post_info",
        "#post-52744 > div > div > div > h1",
        "#post-52744 > div > div > div > div.post_info",
        "#post-56636 > div > div > div > h1",
        "#post-56636 > div > div > div > div.post_info",
        "body > div.wrapper > div > div > div > div.services-page-patient-header > div > div.left-column > h1",
        "body > div.wrapper > div > div > div > div.services-page-patient-header > div > div.left-column > div",
        "#yext-service-cards > div.featured-services > h3",
        "#wpb-content-root > div:nth-child(6) > div > div > div > div > div > div > div > div > div > div:nth-child(1)",
        "#wpb-content-root > div:nth-child(6) > div > div > div > div > div > div > div > div > div > div:nth-child(2)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.section-beacon-light-gray",
        "#estimated-wait-times > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-child(8) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > h2",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > p:nth-child(2)",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > p:nth-child(3)",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > ul",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div > div > p:nth-child(5)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1646147828800",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-child(4) > div > div > div > div > div:nth-child(1) > div > h3",
        "#wpb-content-root > div:nth-child(4) > div > div > div > div > div:nth-child(1) > div > div",
        "#wpb-content-root > div:nth-child(4) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
        "#wpb-content-root > div:nth-child(4) > div > div > div > div > div:nth-child(3)",
        "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1648758542802",
        "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1648758349484",
        "#wpb-content-root > div > div:nth-of-type(5)",
        "body > div.wrapper > div.wrapper_inner > div > div > div.full_width > div.inspiring-stories-container > h3",
        "body > div.wrapper > div.wrapper_inner > div > div > div.full_width > div.be-ix-link-block > div > div.be-block-header",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1607103769499 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1607103769499 > div > div > div > div > div:nth-child(6) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div:nth-child(2) > div > div",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1634225564262 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.vc_custom_1685973736254",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon.light-gray-section",
        "#wpb-content-root > div > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element > div > div:nth-child(7)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(1)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(2)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(3)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(4)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(5)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(6)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(7)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(8)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(9)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(10)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(11)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(12)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(13)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(14)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(15)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(16)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(17)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(18)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(19)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(20)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(21)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(24)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-enfermedades-y-condiciones > div:nth-child(1)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-enfermedades-y-condiciones > div:nth-child(2)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-enfermedades-y-condiciones > div:nth-child(3)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-enfermedades-y-condiciones > div:nth-child(4)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-enfermedades-y-condiciones > div:nth-child(5)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-enfermedades-y-condiciones > div:nth-child(6)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-enfermedades-y-condiciones > div:nth-child(7)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-enfermedades-y-condiciones > div:nth-child(8)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-enfermedades-y-condiciones > div:nth-child(9)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-enfermedades-y-condiciones > div:nth-child(10)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-enfermedades-y-condiciones > div:nth-child(11)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-enfermedades-y-condiciones > div:nth-child(12)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-enfermedades-y-condiciones > div:nth-child(13)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-enfermedades-y-condiciones > div:nth-child(14)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-enfermedades-y-condiciones > div:nth-child(15)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-enfermedades-y-condiciones > div:nth-child(16)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-enfermedades-y-condiciones > div:nth-child(17)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-enfermedades-y-condiciones > div:nth-child(18)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-enfermedades-y-condiciones > div:nth-child(19)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-enfermedades-y-condiciones > div:nth-child(20)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-enfermedades-y-condiciones > div:nth-child(21)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-enfermedades-y-condiciones > div:nth-child(23)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(1)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(2)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(3)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(4)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(5)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(6)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(7)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(8)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(9)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(12)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(13)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(14)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(15)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(16)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(17)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(18)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(19)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(20)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(22)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(25)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(26)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-primeros-auxilios > div:nth-child(1)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-primeros-auxilios > div:nth-child(3)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-primeros-auxilios > div:nth-child(4)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-primeros-auxilios > div:nth-child(5)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-primeros-auxilios > div:nth-child(6)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-primeros-auxilios > div:nth-child(7)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-primeros-auxilios > div:nth-child(8)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-primeros-auxilios > div:nth-child(9)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-primeros-auxilios > div:nth-child(11)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-primeros-auxilios > div:nth-child(12)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-primeros-auxilios > div:nth-child(13)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-primeros-auxilios > div:nth-child(14)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-primeros-auxilios > div:nth-child(16)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-pruebas-y-procedimientos > div:nth-child(1)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-pruebas-y-procedimientos > div:nth-child(2)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-pruebas-y-procedimientos > div:nth-child(3)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-pruebas-y-procedimientos > div:nth-child(4)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-pruebas-y-procedimientos > div:nth-child(5)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-pruebas-y-procedimientos > div:nth-child(6)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-pruebas-y-procedimientos > div:nth-child(7)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-pruebas-y-procedimientos > div:nth-child(8)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-pruebas-y-procedimientos > div:nth-child(9)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-pruebas-y-procedimientos > div:nth-child(10)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-pruebas-y-procedimientos > div:nth-child(11)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-pruebas-y-procedimientos > div:nth-child(12)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-pruebas-y-procedimientos > div:nth-child(13)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-pruebas-y-procedimientos > div:nth-child(14)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-pruebas-y-procedimientos > div:nth-child(15)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-pruebas-y-procedimientos > div:nth-child(16)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-pruebas-y-procedimientos > div:nth-child(17)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-pruebas-y-procedimientos > div:nth-child(18)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-pruebas-y-procedimientos > div:nth-child(20)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recetas > div:nth-child(1)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recetas > div:nth-child(2)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recetas > div:nth-child(3)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recetas > div:nth-child(4)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recetas > div:nth-child(5)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recetas > div:nth-child(6)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recetas > div:nth-child(7)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recetas > div:nth-child(8)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recetas > div:nth-child(11)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recetas > div:nth-child(12)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recetas > div:nth-child(14)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recetas > div:nth-child(15)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recetas > div:nth-child(16)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recetas > div:nth-child(17)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recetas > div:nth-child(18)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recetas > div:nth-child(20)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recetas > div:nth-child(21)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recetas > div:nth-child(22)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-sintomas > div:nth-child(1)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-sintomas > div:nth-child(2)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-sintomas > div:nth-child(3)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-sintomas > div:nth-child(4)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-sintomas > div:nth-child(5)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-sintomas > div:nth-child(6)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-sintomas > div:nth-child(7)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-sintomas > div:nth-child(8)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-sintomas > div:nth-child(9)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-sintomas > div:nth-child(10)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-sintomas > div:nth-child(11)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-sintomas > div:nth-child(12)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-sintomas > div:nth-child(13)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-sintomas > div:nth-child(14)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-sintomas > div:nth-child(15)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-sintomas > div:nth-child(16)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(1)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(2)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(3)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(4)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(5)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(6)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(7)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(8)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(9)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(10)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(11)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(12)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(13)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(14)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(15)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(16)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(17)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(18)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(19)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(20)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(21)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(22)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(23)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(27)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(31)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(1)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(2)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(3)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(4)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(5)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(6)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(7)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(8)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(9)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(10)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(11)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(12)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(13)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(14)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(15)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(16)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(17)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(18)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(19)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(20)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(21)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(22)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(24)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(25)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(1)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(2)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(3)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(4)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(5)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(6)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(7)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(8)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(9)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(11)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(12)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(13)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(14)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(15)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(16)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(17)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(18)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(19)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(20)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(21)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(22)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(24)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-firstaid > div:nth-child(1)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-firstaid > div:nth-child(2)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-firstaid > div:nth-child(3)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-firstaid > div:nth-child(5)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-firstaid > div:nth-child(6)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-firstaid > div:nth-child(8)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-firstaid > div:nth-child(12)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-firstaid > div:nth-child(13)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-firstaid > div:nth-child(14)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(1)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(2)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(3)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(4)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(5)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(6)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(7)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(8)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(9)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(12)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(13)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(14)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(15)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(16)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(17)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(18)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(19)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(20)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(21)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(22)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(23)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(24)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-symptoms > div:nth-child(1)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-symptoms > div:nth-child(2)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-symptoms > div:nth-child(3)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-symptoms > div:nth-child(4)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-symptoms > div:nth-child(5)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-symptoms > div:nth-child(6)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-symptoms > div:nth-child(7)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-symptoms > div:nth-child(8)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-symptoms > div:nth-child(11)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-symptoms > div:nth-child(12)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-symptoms > div:nth-child(14)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-symptoms > div:nth-child(15)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-symptoms > div:nth-child(16)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-symptoms > div:nth-child(17)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-symptoms > div:nth-child(19)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-symptoms > div:nth-child(20)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-symptoms > div:nth-child(21)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(1)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(2)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(3)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(4)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(5)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(6)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(7)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(8)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(9)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(11)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(12)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(13)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(14)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(15)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(16)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(17)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(18)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(19)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(20)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(21)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(22)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(24)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-blue",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.vc_custom_1685973699276",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.vc_custom_1685973764794",
        "#wpb-content-root > div:nth-child(4) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.vc_custom_1685973778664",
        "#wpb-content-root > div:nth-child(4) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1635347776469",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-orange",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1601301016429",
        "#inspire-row-4col",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(22)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articulos > div:nth-child(23)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-enfermedades-y-condiciones > div:nth-child(22)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(10)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(11)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(21)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(23)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-preguntas-frecuentes > div:nth-child(24)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-primeros-auxilios > div:nth-child(2)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-primeros-auxilios > div:nth-child(10)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-primeros-auxilios > div:nth-child(15)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-primeros-auxilios > div:nth-child(17)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-pruebas-y-procedimientos > div:nth-child(19)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-pruebas-y-procedimientos > div:nth-child(21)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-pruebas-y-procedimientos > div:nth-child(22)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recetas > div:nth-child(9)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recetas > div:nth-child(10)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recetas > div:nth-child(13)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recetas > div:nth-child(19)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recetas > div:nth-child(23)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-sintomas > div:nth-child(17)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(24)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(25)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(26)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(28)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(29)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(30)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-articles > div:nth-child(32)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-diseases-and-conditions > div:nth-child(23)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(10)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(23)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-faqs > div:nth-child(25)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-firstaid > div:nth-child(4)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-firstaid > div:nth-child(7)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-firstaid > div:nth-child(9)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-firstaid > div:nth-child(10)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-firstaid > div:nth-child(11)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-firstaid > div:nth-child(15)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(10)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(11)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-recipes > div:nth-child(25)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-symptoms > div:nth-child(9)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-symptoms > div:nth-child(10)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-symptoms > div:nth-child(13)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-symptoms > div:nth-child(18)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-symptoms > div:nth-child(22)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(10)",
        "body > div.wrapper > div > div > div.content_inner > div > div.default_template_holder.clearfix.page_container_inner.mayo-inner-page.full-width > div > div > div.beacon-index.beacon-index-tests-and-procedures > div:nth-child(23)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1610516671260"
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
        "columns-feature",
        "columns-tiles",
        "cards-icon",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "embed-video",
        "event-list",
        "event-details",
        "article-list",
        "hero-banner",
        "cards-teaser",
        "urgent-care-queue",
        "alert-banner",
        "breadcrumbs",
        "library-index"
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
        "columns-feature",
        "columns-tiles",
        "cards-icon",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "embed-video",
        "event-list",
        "event-details",
        "article-list",
        "hero-banner",
        "cards-teaser",
        "urgent-care-queue",
        "alert-banner",
        "breadcrumbs",
        "library-index"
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
        "columns-feature",
        "columns-tiles",
        "cards-icon",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "embed-video",
        "event-list",
        "event-details",
        "article-list",
        "hero-banner",
        "cards-teaser",
        "urgent-care-queue",
        "alert-banner",
        "breadcrumbs",
        "library-index"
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
        "columns-feature",
        "columns-tiles",
        "cards-icon",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "embed-video",
        "event-list",
        "event-details",
        "article-list",
        "hero-banner",
        "cards-teaser",
        "urgent-care-queue",
        "alert-banner",
        "breadcrumbs",
        "library-index"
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
        "columns-feature",
        "columns-tiles",
        "cards-icon",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "embed-video",
        "event-list",
        "event-details",
        "article-list",
        "hero-banner",
        "cards-teaser",
        "urgent-care-queue",
        "alert-banner",
        "breadcrumbs",
        "library-index"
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
        "columns-feature",
        "columns-tiles",
        "cards-icon",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "embed-video",
        "event-list",
        "event-details",
        "article-list",
        "hero-banner",
        "cards-teaser",
        "urgent-care-queue",
        "alert-banner",
        "breadcrumbs",
        "library-index"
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
        "columns-feature",
        "columns-tiles",
        "cards-icon",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "embed-video",
        "event-list",
        "event-details",
        "article-list",
        "hero-banner",
        "cards-teaser",
        "urgent-care-queue",
        "alert-banner",
        "breadcrumbs",
        "library-index"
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
        "columns-feature",
        "columns-tiles",
        "cards-icon",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "embed-video",
        "event-list",
        "event-details",
        "article-list",
        "hero-banner",
        "cards-teaser",
        "urgent-care-queue",
        "alert-banner",
        "breadcrumbs",
        "library-index"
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
        "columns-feature",
        "columns-tiles",
        "cards-icon",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "embed-video",
        "event-list",
        "event-details",
        "article-list",
        "hero-banner",
        "cards-teaser",
        "urgent-care-queue",
        "alert-banner",
        "breadcrumbs",
        "library-index"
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
        "columns-feature",
        "columns-tiles",
        "cards-icon",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "embed-video",
        "event-list",
        "event-details",
        "article-list",
        "hero-banner",
        "cards-teaser",
        "urgent-care-queue",
        "alert-banner",
        "breadcrumbs",
        "library-index"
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
        "columns-feature",
        "columns-tiles",
        "cards-icon",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "embed-video",
        "event-list",
        "event-details",
        "article-list",
        "hero-banner",
        "cards-teaser",
        "urgent-care-queue",
        "alert-banner",
        "breadcrumbs",
        "library-index"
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
        "columns-feature",
        "columns-tiles",
        "cards-icon",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "embed-video",
        "event-list",
        "event-details",
        "article-list",
        "hero-banner",
        "cards-teaser",
        "urgent-care-queue",
        "alert-banner",
        "breadcrumbs",
        "library-index"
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
        "columns-feature",
        "columns-tiles",
        "cards-icon",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "embed-video",
        "event-list",
        "event-details",
        "article-list",
        "hero-banner",
        "cards-teaser",
        "urgent-care-queue",
        "alert-banner",
        "breadcrumbs",
        "library-index"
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
        "columns-feature",
        "columns-tiles",
        "cards-icon",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "embed-video",
        "event-list",
        "event-details",
        "article-list",
        "hero-banner",
        "cards-teaser",
        "urgent-care-queue",
        "alert-banner",
        "breadcrumbs",
        "library-index"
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
        "columns-feature",
        "columns-tiles",
        "cards-icon",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "embed-video",
        "event-list",
        "event-details",
        "article-list",
        "hero-banner",
        "cards-teaser",
        "urgent-care-queue",
        "alert-banner",
        "breadcrumbs",
        "library-index"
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
        "columns-feature",
        "columns-tiles",
        "cards-icon",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "embed-video",
        "event-list",
        "event-details",
        "article-list",
        "hero-banner",
        "cards-teaser",
        "urgent-care-queue",
        "alert-banner",
        "breadcrumbs",
        "library-index"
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
        "columns-feature",
        "columns-tiles",
        "cards-icon",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "embed-video",
        "event-list",
        "event-details",
        "article-list",
        "hero-banner",
        "cards-teaser",
        "urgent-care-queue",
        "alert-banner",
        "breadcrumbs",
        "library-index"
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
        "columns-feature",
        "columns-tiles",
        "cards-icon",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "embed-video",
        "event-list",
        "event-details",
        "article-list",
        "hero-banner",
        "cards-teaser",
        "urgent-care-queue",
        "alert-banner",
        "breadcrumbs",
        "library-index"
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
        "columns-feature",
        "columns-tiles",
        "cards-icon",
        "cards-provider",
        "location-cards",
        "accordion-faq",
        "embed-video",
        "event-list",
        "event-details",
        "article-list",
        "hero-banner",
        "cards-teaser",
        "urgent-care-queue",
        "alert-banner",
        "breadcrumbs",
        "library-index"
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
    "https://www.beaconhealthsystem.org/a-leader-in-complete-heart-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/accolades/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/anticoagulation-clinic/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/beacon-careers/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/beacon-otolaryngology-audiology-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/cardiologists-2/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/community/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/conditions-and-education/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/diagnostic-online-scheduling/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/electrophysiologist/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/employers/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/eosedge/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/es/libreria/articulos/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/es/libreria/enfermedades-y-condiciones/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/es/libreria/preguntas-frecuentes/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/es/libreria/primeros-auxilios/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/es/libreria/pruebas-y-procedimientos/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/es/libreria/recetas/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/es/libreria/sintomas/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/flu-symptoms/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/heart-failure-team/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/heart-surgeons-2/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/internal-medicine/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/interventional-radiology-education-and-resources/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/left-atrial-appendage-closure-is-it-right-for-me/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/library/articles/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/library/diseases-and-conditions/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/library/faqs/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/library/first-aid/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/library/recipes/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/library/symptoms/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/library/tests-and-procedures/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/manage-your-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/media-center/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/mitral-and-tricuspid-valve-clips/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/monarch-robotic-bronchoscopy/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/news-archive/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/pain-management/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/pediatrics/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/preventive-screenings/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/procedures-and-services/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/providers-and-quality/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/rheumatology/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/series/prep-for-childbirth-2-week-series-egh-2024-6/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/series/preparing-for-childbirth-class-3-week-series-memorial-hospital-2026/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/series/preparing-for-childbirth-one-day-memorial-hospital-2026/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/series/preparing-for-childbirth-weeknight-memorial-hospital-2023/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/series/virtual-preparing-for-breastfeeding-success-memorial-hospital/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/services/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/stroke-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/stroke-specialists/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/transcatheter-aortic-valve-replacement/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/urgent-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/vascular-education-and-resources/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/vascular-interventional-radiologists/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/vascular-surgeons/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/about-us/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/administrative-fellowship-program/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/bright-future-associates/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/life-stage-lifestyle/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/serving-patients-from-plymouth-indiana/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/sue/": [
      "div.geo-modal"
    ]
  }
};

const parsers = {
  'alert-banner': alertBannerParser,
  'breadcrumbs': breadcrumbsParser,
  'columns-media': columnsMediaParser,
  'cards-teaser': cardsTeaserParser,
  'cards-provider': cardsProviderParser,
  'accordion-faq': accordionFaqParser,
  'article-list': articleListParser,
  'location-cards': locationCardsParser,
  'embed-video': embedVideoParser,
  'columns-feature': columnsFeatureParser,
  'cards-icon': cardsIconParser,
  'library-index': libraryIndexParser,
  'hero-banner': heroBannerParser,
  'event-list': eventListParser,
  'az-index': azIndexParser,
  'urgent-care-queue': urgentCareQueueParser,
  'columns-tiles': columnsTilesParser,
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
