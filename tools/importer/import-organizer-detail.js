/* eslint-disable */
/* global WebImporter */

import alertBannerParser from './parsers/alert-banner.js';
import organizerDetailsParser from './parsers/organizer-details.js';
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
  "name": "organizer-detail",
  "urls": [
    "https://www.beaconhealthsystem.org/organizer/20488/",
    "https://www.beaconhealthsystem.org/organizer/beacon-cancer-care/",
    "https://www.beaconhealthsystem.org/organizer/beacon-community-impact/",
    "https://www.beaconhealthsystem.org/organizer/beacon-health-system/",
    "https://www.beaconhealthsystem.org/organizer/beacon-sports-performance/",
    "https://www.beaconhealthsystem.org/organizer/bridget-hardy/",
    "https://www.beaconhealthsystem.org/organizer/del-stukel/",
    "https://www.beaconhealthsystem.org/organizer/kristyn-beaver/",
    "https://www.beaconhealthsystem.org/organizer/morgan-mayes/",
    "https://www.beaconhealthsystem.org/organizer/morgan-mrozinski/",
    "https://www.beaconhealthsystem.org/organizer/sunburst-races/",
    "https://www.beaconhealthsystem.org/organizer/test/"
  ],
  "description": "Event organizer page: organizer name and contact details with their upcoming events",
  "blocks": [
    {
      "name": "alert-banner",
      "instances": [
        "section.header-notice"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/organizer/20488/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/organizer/beacon-cancer-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/organizer/beacon-community-impact/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/organizer/beacon-health-system/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/organizer/beacon-sports-performance/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/organizer/bridget-hardy/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/organizer/del-stukel/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/organizer/kristyn-beaver/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/organizer/morgan-mayes/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/organizer/morgan-mrozinski/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/organizer/sunburst-races/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/organizer/test/": [
          "body > div.wrapper > div > section"
        ]
      }
    },
    {
      "name": "organizer-details",
      "instances": [
        "div.tribe-events-view div.tribe-events-pro-organizer__meta"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/organizer/20488/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-organizer__meta.tribe-common-g-row.tribe-events-pro-organizer__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/organizer/beacon-cancer-care/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-organizer__meta.tribe-common-g-row.tribe-events-pro-organizer__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/organizer/beacon-community-impact/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-organizer__meta.tribe-common-g-row.tribe-events-pro-organizer__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/organizer/beacon-health-system/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-organizer__meta.tribe-common-g-row.tribe-events-pro-organizer__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/organizer/beacon-sports-performance/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-organizer__meta.tribe-common-g-row.tribe-events-pro-organizer__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/organizer/bridget-hardy/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-organizer__meta.tribe-common-g-row.tribe-events-pro-organizer__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/organizer/del-stukel/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-organizer__meta.tribe-common-g-row.tribe-events-pro-organizer__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/organizer/kristyn-beaver/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-organizer__meta.tribe-common-g-row.tribe-events-pro-organizer__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/organizer/morgan-mayes/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-organizer__meta.tribe-common-g-row.tribe-events-pro-organizer__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/organizer/morgan-mrozinski/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-organizer__meta.tribe-common-g-row.tribe-events-pro-organizer__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/organizer/sunburst-races/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-organizer__meta.tribe-common-g-row.tribe-events-pro-organizer__meta--has-details"
        ],
        "https://www.beaconhealthsystem.org/organizer/test/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-pro-organizer__meta.tribe-common-g-row.tribe-events-pro-organizer__meta--has-details"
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
        "https://www.beaconhealthsystem.org/organizer/20488/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-organizer__meta-email-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/organizer/beacon-cancer-care/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-organizer__meta-phone-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/organizer/beacon-community-impact/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-organizer__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/organizer/beacon-health-system/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-organizer__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/organizer/beacon-sports-performance/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-organizer__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/organizer/bridget-hardy/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-organizer__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/organizer/del-stukel/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-organizer__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/organizer/kristyn-beaver/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-organizer__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/organizer/morgan-mayes/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-organizer__meta-email-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/organizer/morgan-mrozinski/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-organizer__meta-email-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/organizer/sunburst-races/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-organizer__meta-website-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ],
        "https://www.beaconhealthsystem.org/organizer/test/": [
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-events-pro-organizer__meta-email-icon-svg",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > nav",
          "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > div.tribe-events-c-subscribe-dropdown__container"
        ]
      }
    },
    {
      "name": "cards-teaser",
      "instances": [
        "div.be-related-link-container"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/organizer/20488/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/organizer/beacon-cancer-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/organizer/beacon-community-impact/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/organizer/beacon-health-system/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/organizer/beacon-sports-performance/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/organizer/bridget-hardy/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/organizer/del-stukel/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/organizer/kristyn-beaver/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/organizer/morgan-mayes/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/organizer/morgan-mrozinski/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/organizer/sunburst-races/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/organizer/test/": [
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
      "name": "organizer events view (organizer name h1, back link, organizer meta, events from this organizer)",
      "selector": [
        "div.tribe-events-view"
      ],
      "style": "organizer-view",
      "blocks": [
        "organizer-details",
        "event-list"
      ],
      "defaultContent": [
        "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__title",
        "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > nav",
        "body > div.wrapper > div > div > div > div.tribe-common.tribe-events.tribe-events-view.tribe-events-view--organizer.tribe-events-view--list.tribe-events--has-filter-bar.tribe-events--filter-bar-vertical.tribe-events-pro.tribe-common--breakpoint-xsmall.tribe-common--breakpoint-medium.tribe-common--breakpoint-full > section > header > div.tribe-events-header__content-title",
        "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-block-header"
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
    "https://www.beaconhealthsystem.org/organizer/20488/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/organizer/beacon-cancer-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/organizer/beacon-community-impact/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/organizer/beacon-health-system/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/organizer/beacon-sports-performance/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/organizer/bridget-hardy/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/organizer/del-stukel/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/organizer/kristyn-beaver/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/organizer/morgan-mayes/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/organizer/morgan-mrozinski/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/organizer/sunburst-races/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/organizer/test/": [
      "div.geo-modal"
    ]
  }
};

const parsers = {
  'alert-banner': alertBannerParser,
  'organizer-details': organizerDetailsParser,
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
