# event-list

Custom **custom** block. Purpose: Native list of events from a query index or sheet, with toolbar, keyword search, filters, subscribe link and empty state.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: optional config rows (label | value): Source (index/sheet URL, default /events/query-index.json), Fallback (sheet read when the index 404s or is empty, default /events/events-index.json; off disables), Sheet, Limit (page size, default 10; cards default 3), Category / Venue / City (pre-filter; Category also filters the related-cards option), Subscribe (one or more calendar links: iCal/webcal/Google/Outlook), No Results (empty-state message), View All (link, cards option). Any other rows (heading, text, buttons) render as intro content above the list. Index columns: title, path, startDate, endDate, allDay, venue, city, category (comma-separated), image, description.

## Supported variations

| Variation | Option class |
| --- | --- |
| Related Cards | `related-cards` |
| Cyan | `cyan` |

## Wire Blocks

| Direction | Port | Value |
| --- | --- | --- |
| in | `filterState` | from `event-filter-<n>`: `{ q, facets, past, from, to, page }` (list shape only) |
| out | `pageChange` | `{ page }` when the visitor pages (wire back to the filter for URL sync) |

Registers as `event-list-<n>` (scripts/wiring.js `wiringHandle`; authored blocks get their final id after the wiring blocks exist, so ids owned by binding rows are skipped).

Shapes:

- **List** (created from a binding row, or `Toolbar: off`): paging bar (previous / next / Today
  and the date range heading), month-grouped list, empty state. All filtering comes from
  `filterState`. Binding columns: `source`, `fallback`, `sheet`, `pageSize` (or `limit`, default 10),
  `emptyMessage`, and the **locked pre-filters** `venue`, `organizer`, `series`, `category`,
  `city` (venue/organizer/series pages: `venue: {meta:venue}`). They are merged into every
  `filterState` and hide those filters in the wired event-filter.
- **Combined, DEPRECATED**: an authored block table without wiring keeps the original toolbar,
  keyword search, filters and subscribe links, with its own URL params `?q ?category ?venue
  ?city ?past=1` (now matched by the shared `scripts/events.js`). Kept so authored pages render
  until Phase C re-imports them as `event-filter` + `event-list` bindings; remove it then.
- **related-cards**: unchanged (a few upcoming events, no ports used).
- **Dedupe**: while an authored combined list is on the page, `event-filter` and `event-list`
  binding rows are skipped (a `Toolbar: off` list covers `event-list` only, related-cards only
  `related-cards` rows). The block stamps `data-shape` (`combined`/`list`/`cards`) for this;
  see docs/wiring.md.

## Universal Editor fields

N/A (Document Authoring project)
