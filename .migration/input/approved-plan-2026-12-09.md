# Approved migration plan — beaconhealthsystem.org (plan of record)

Proposed by AEM Coder in plan mode on 2026-12-09 (session under a previous workspace
binding); approved by the operator on 2026-12-09 including the revised section 3c block
catalog. This file is the plan of record for the Execute-mode run in this workspace.
Where a decision below disagrees with what you measure on the live source, flag the
disagreement and propose the correction before deviating; otherwise proceed and push
commits as you go.

## Source scale (2026-12-09 crawl)

~2,741 pages: ~380 authored + ~1,765 news + ~388 tag/author pages; ~71 events;
~67 locations; EN+ES health library; 16 templates (T1-T16).
Stack: WordPress + WPBakery + The Events Calendar + Yext (Answers + Pages).

## Block catalog (section 3c, approved)

Adapt from community references. Read the reference code but REWRITE, do not copy:
Block Party repos carry unchecked licences, so treat them as design references only.

- article-list <- Block Party "Content Filter Hub" (News Landing) + ffetch; news-at-scale
  must run off a query index, not be migrated page by page
- breadcrumbs <- Block Party Breadcrumb (elixirsolutions), minus its fixed 1s delay and
  fetch-every-parent
- event-list <- Block Party Calendar Implementation (meejain/calendar-demo) data model;
  native list view; drop the FullCalendar/rrule/moment CDN stack
- location-cards <- Block Party Store Locator (ShivaniM123/da-store-locator) pattern;
  Google Maps dropped; Yext live API as the data source
- newsletter-signup <- Block Collection Form; switch to Block Party Form Block (adobe/afb)
  only if the email service turns out to be Marketo or Salesforce
- urgent-care-queue layout <- Block Collection Carousel

Build from scratch, justified because no reference exists: site-search (Yext Answers),
location-personalize (ZIP set-my-location), urgent-care-queue data layer (ClockwiseMD),
alert-banner (Block Party Note/Alert is a style reference only - not dismissible),
article-header, event-details. library-index and article are phase 2.

Standard Block Collection blocks for everything else (nav, footer, cards, columns, tabs,
photo-gallery, video, form basics).

Site chrome as fragments: navbar, footer, skip-link, mobile-menu-button.

Yext provider search stays external (known gap, not in scope).

## Execution order (staged import, wknd run-2 playbook)

1. One representative page per template first.
2. Global styles + chrome fragments.
3. Bulk import per template.
4. Write .migration/project.json with the DA type and block library.

Acceptance test: final per-block instance counts must match the source crawl's counts
exactly.
