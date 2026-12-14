/* eslint-disable */
/* global WebImporter */

import alertBannerParser from './parsers/alert-banner.js';
import venueDetailsParser from './parsers/venue-details.js';
import eventListParser from './parsers/event-list.js';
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
  "name": "venue-detail",
  "urls": [
    "https://www.beaconhealthsystem.org/venue/aloft-south-bend/",
    "https://www.beaconhealthsystem.org/venue/ambulatory-infusion-center/",
    "https://www.beaconhealthsystem.org/venue/amc-classic-elkhart-14/",
    "https://www.beaconhealthsystem.org/venue/amc-south-bend-16/",
    "https://www.beaconhealthsystem.org/venue/beacon-central-office/",
    "https://www.beaconhealthsystem.org/venue/beacon-health-and-fitness-center-mishawaka/",
    "https://www.beaconhealthsystem.org/venue/beacon-health-and-fitness-south-bend/",
    "https://www.beaconhealthsystem.org/venue/beacon-health-fitness-granger/",
    "https://www.beaconhealthsystem.org/venue/beacon-medical-group-cleveland-road/",
    "https://www.beaconhealthsystem.org/venue/beacon-medical-group-ireland-road/",
    "https://www.beaconhealthsystem.org/venue/beacon-medical-group-laporte-2/",
    "https://www.beaconhealthsystem.org/venue/beacon-medical-group-laporte/",
    "https://www.beaconhealthsystem.org/venue/beacon-medical-group-main-street/",
    "https://www.beaconhealthsystem.org/venue/beacon-medical-group-nappanee/",
    "https://www.beaconhealthsystem.org/venue/beacon-medical-group-pediatrics-ireland-road/",
    "https://www.beaconhealthsystem.org/venue/beacon-medical-group-pediatrics-main-street/",
    "https://www.beaconhealthsystem.org/venue/beacon-medical-group-schwartz-wiekamp/",
    "https://www.beaconhealthsystem.org/venue/beacon-medical-group-wakarusa/",
    "https://www.beaconhealthsystem.org/venue/beacon-sports-performance/",
    "https://www.beaconhealthsystem.org/venue/bremen-high-school/",
    "https://www.beaconhealthsystem.org/venue/century-center-convention-hall-b/",
    "https://www.beaconhealthsystem.org/venue/compton-family-ice-arena/",
    "https://www.beaconhealthsystem.org/venue/culver-lakefest/",
    "https://www.beaconhealthsystem.org/venue/debartolo-hall/",
    "https://www.beaconhealthsystem.org/venue/elkhart-general-hospital-2/",
    "https://www.beaconhealthsystem.org/venue/elkhart-general-hospital/",
    "https://www.beaconhealthsystem.org/venue/elkhart-health-and-aquatics-center/",
    "https://www.beaconhealthsystem.org/venue/elkhart-health-and-aquatics/",
    "https://www.beaconhealthsystem.org/venue/elkhart-health-aqautics/",
    "https://www.beaconhealthsystem.org/venue/feed-indiana-food-bank/",
    "https://www.beaconhealthsystem.org/venue/howard-park/",
    "https://www.beaconhealthsystem.org/venue/jordan-hall-of-science/",
    "https://www.beaconhealthsystem.org/venue/lasalle-park-recreation-center/",
    "https://www.beaconhealthsystem.org/venue/leighton-center/",
    "https://www.beaconhealthsystem.org/venue/memorial-hospital-2/",
    "https://www.beaconhealthsystem.org/venue/memorial-hospital/",
    "https://www.beaconhealthsystem.org/venue/mishawaka-ironworks/",
    "https://www.beaconhealthsystem.org/venue/morris-inn-university-of-notre-dame/",
    "https://www.beaconhealthsystem.org/venue/one-day-in-the-sun-event/",
    "https://www.beaconhealthsystem.org/venue/pavilion-ii/",
    "https://www.beaconhealthsystem.org/venue/plymouth-lifeplex-fitness-center/",
    "https://www.beaconhealthsystem.org/venue/purcell-pavilion/",
    "https://www.beaconhealthsystem.org/venue/raclin-hall-university-of-notre-dame/",
    "https://www.beaconhealthsystem.org/venue/sister-maura-brannick/",
    "https://www.beaconhealthsystem.org/venue/st-joseph-county-public-library-tutt-branch/",
    "https://www.beaconhealthsystem.org/venue/sunburst-races/",
    "https://www.beaconhealthsystem.org/venue/venue-beacon-health-fitness-elkhart/"
  ],
  "description": "Event venue page: venue name, address and map details with its upcoming events",
  "blocks": [
    {
      "name": "alert-banner",
      "instances": [
        "section.header-notice"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/venue/aloft-south-bend/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/ambulatory-infusion-center/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/amc-classic-elkhart-14/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/amc-south-bend-16/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-central-office/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-health-and-fitness-center-mishawaka/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-health-and-fitness-south-bend/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-health-fitness-granger/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-cleveland-road/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-ireland-road/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-laporte-2/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-laporte/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-main-street/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-nappanee/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-pediatrics-ireland-road/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-pediatrics-main-street/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-schwartz-wiekamp/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-wakarusa/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-sports-performance/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/bremen-high-school/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/century-center-convention-hall-b/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/compton-family-ice-arena/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/culver-lakefest/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/debartolo-hall/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/elkhart-general-hospital-2/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/elkhart-general-hospital/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/elkhart-health-and-aquatics-center/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/elkhart-health-and-aquatics/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/elkhart-health-aqautics/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/feed-indiana-food-bank/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/howard-park/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/jordan-hall-of-science/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/lasalle-park-recreation-center/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/leighton-center/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/memorial-hospital-2/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/memorial-hospital/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/mishawaka-ironworks/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/morris-inn-university-of-notre-dame/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/one-day-in-the-sun-event/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/pavilion-ii/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/plymouth-lifeplex-fitness-center/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/purcell-pavilion/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/raclin-hall-university-of-notre-dame/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/sister-maura-brannick/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/st-joseph-county-public-library-tutt-branch/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/sunburst-races/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/venue/venue-beacon-health-fitness-elkhart/": [
          "body > div.wrapper > div > section"
        ]
      }
    },
    {
      "name": "venue-details",
      "instances": [
        "div.tribe-events-view div.tribe-events-pro-venue__meta"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/venue/aloft-south-bend/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/ambulatory-infusion-center/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/amc-classic-elkhart-14/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/amc-south-bend-16/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-central-office/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-health-and-fitness-center-mishawaka/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-content.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-health-and-fitness-south-bend/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-health-fitness-granger/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-cleveland-road/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-ireland-road/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-laporte-2/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-laporte/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-main-street/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-nappanee/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-pediatrics-ireland-road/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-pediatrics-main-street/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-schwartz-wiekamp/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-wakarusa/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-sports-performance/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/bremen-high-school/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/century-center-convention-hall-b/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/compton-family-ice-arena/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/culver-lakefest/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/debartolo-hall/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/elkhart-general-hospital-2/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/elkhart-general-hospital/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/elkhart-health-and-aquatics-center/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/elkhart-health-and-aquatics/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/elkhart-health-aqautics/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/feed-indiana-food-bank/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/howard-park/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/jordan-hall-of-science/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/lasalle-park-recreation-center/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/leighton-center/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/memorial-hospital-2/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/memorial-hospital/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/mishawaka-ironworks/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/morris-inn-university-of-notre-dame/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/one-day-in-the-sun-event/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/pavilion-ii/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/plymouth-lifeplex-fitness-center/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/purcell-pavilion/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/raclin-hall-university-of-notre-dame/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/sister-maura-brannick/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/st-joseph-county-public-library-tutt-branch/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/sunburst-races/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-venue__meta.tribe-events-pro-venue__meta--has-map.tribe-events-pro-venue__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/venue/venue-beacon-health-fitness-elkhart/": [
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
        "https://www.beaconhealthsystem.org/venue/aloft-south-bend/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-address-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/ambulatory-infusion-center/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/amc-classic-elkhart-14/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/amc-south-bend-16/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-central-office/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-address-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-health-and-fitness-center-mishawaka/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-address-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-health-and-fitness-south-bend/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-health-fitness-granger/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-cleveland-road/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-ireland-road/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-phone-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-laporte-2/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-laporte/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-main-street/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-nappanee/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-pediatrics-ireland-road/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-pediatrics-main-street/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-schwartz-wiekamp/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-wakarusa/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-sports-performance/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/bremen-high-school/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/century-center-convention-hall-b/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/compton-family-ice-arena/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-address-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/culver-lakefest/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-address-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/debartolo-hall/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/elkhart-general-hospital-2/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/elkhart-general-hospital/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-address-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/elkhart-health-and-aquatics-center/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/elkhart-health-and-aquatics/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/elkhart-health-aqautics/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/feed-indiana-food-bank/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-address-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/howard-park/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-address-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/jordan-hall-of-science/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-address-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/lasalle-park-recreation-center/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-address-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/leighton-center/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-phone-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/memorial-hospital-2/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/memorial-hospital/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-address-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/mishawaka-ironworks/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-address-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/morris-inn-university-of-notre-dame/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-address-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/one-day-in-the-sun-event/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-address-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/pavilion-ii/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-address-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/plymouth-lifeplex-fitness-center/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-address-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/purcell-pavilion/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-address-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/raclin-hall-university-of-notre-dame/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-address-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/sister-maura-brannick/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-address-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/st-joseph-county-public-library-tutt-branch/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-address-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/sunburst-races/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/venue/venue-beacon-health-fitness-elkhart/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-venue__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ]
      }
    },
    {
      "name": "cards-teaser",
      "instances": [
        "div.be-related-link-container"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/venue/aloft-south-bend/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/ambulatory-infusion-center/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/amc-classic-elkhart-14/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/amc-south-bend-16/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-central-office/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-health-and-fitness-center-mishawaka/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-health-and-fitness-south-bend/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-health-fitness-granger/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-cleveland-road/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-ireland-road/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-laporte-2/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-laporte/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-main-street/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-nappanee/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-pediatrics-ireland-road/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-pediatrics-main-street/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-schwartz-wiekamp/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-medical-group-wakarusa/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/beacon-sports-performance/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/bremen-high-school/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/century-center-convention-hall-b/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/compton-family-ice-arena/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/culver-lakefest/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/debartolo-hall/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/elkhart-general-hospital-2/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/elkhart-general-hospital/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/elkhart-health-and-aquatics-center/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/elkhart-health-and-aquatics/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/elkhart-health-aqautics/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/feed-indiana-food-bank/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/howard-park/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/jordan-hall-of-science/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/lasalle-park-recreation-center/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/leighton-center/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/memorial-hospital-2/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/memorial-hospital/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/mishawaka-ironworks/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/morris-inn-university-of-notre-dame/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/one-day-in-the-sun-event/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/pavilion-ii/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/plymouth-lifeplex-fitness-center/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/purcell-pavilion/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/raclin-hall-university-of-notre-dame/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/sister-maura-brannick/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/st-joseph-county-public-library-tutt-branch/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/sunburst-races/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/venue/venue-beacon-health-fitness-elkhart/": [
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
      "id": "events",
      "name": "venue events view (venue name h1, back link, venue meta, events at this venue list)",
      "selector": [
        "div.tribe-events-view"
      ],
      "style": "venue-view",
      "blocks": [
        "venue-details",
        "event-list"
      ],
      "defaultContent": [
        "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__title",
        "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > nav",
        "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__content-title",
        "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-block-header",
        "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--venue.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > ul"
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
    "https://www.beaconhealthsystem.org/venue/aloft-south-bend/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/ambulatory-infusion-center/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/amc-classic-elkhart-14/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/amc-south-bend-16/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/beacon-central-office/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/beacon-health-and-fitness-center-mishawaka/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/beacon-health-and-fitness-south-bend/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/beacon-health-fitness-granger/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/beacon-medical-group-cleveland-road/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/beacon-medical-group-ireland-road/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/beacon-medical-group-laporte-2/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/beacon-medical-group-laporte/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/beacon-medical-group-main-street/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/beacon-medical-group-nappanee/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/beacon-medical-group-pediatrics-ireland-road/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/beacon-medical-group-pediatrics-main-street/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/beacon-medical-group-schwartz-wiekamp/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/beacon-medical-group-wakarusa/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/beacon-sports-performance/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/bremen-high-school/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/century-center-convention-hall-b/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/compton-family-ice-arena/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/culver-lakefest/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/debartolo-hall/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/elkhart-general-hospital-2/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/elkhart-general-hospital/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/elkhart-health-and-aquatics-center/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/elkhart-health-and-aquatics/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/elkhart-health-aqautics/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/feed-indiana-food-bank/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/howard-park/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/jordan-hall-of-science/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/lasalle-park-recreation-center/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/leighton-center/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/memorial-hospital-2/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/memorial-hospital/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/mishawaka-ironworks/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/morris-inn-university-of-notre-dame/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/one-day-in-the-sun-event/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/pavilion-ii/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/plymouth-lifeplex-fitness-center/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/purcell-pavilion/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/raclin-hall-university-of-notre-dame/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/sister-maura-brannick/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/st-joseph-county-public-library-tutt-branch/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/sunburst-races/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/venue/venue-beacon-health-fitness-elkhart/": [
      "div.geo-modal"
    ]
  }
};

const parsers = {
  'alert-banner': alertBannerParser,
  'venue-details': venueDetailsParser,
  'event-list': eventListParser,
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
