# event-list

Custom **custom** block. Purpose: Native list of events from a query index or sheet, with toolbar, keyword search, filters, subscribe link and empty state.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: optional config rows (label | value): Source (index/sheet URL, default /events/query-index.json), Sheet, Limit (page size, default 10; cards default 3), Category / Venue / City (pre-filter; Category also filters the related-cards option), Subscribe (one or more calendar links: iCal/webcal/Google/Outlook), No Results (empty-state message), View All (link, cards option). Any other rows (heading, text, buttons) render as intro content above the list. Index columns: title, path, startDate, endDate, allDay, venue, city, category (comma-separated), image, description.

## Supported variations

| Variation | Option class |
| --- | --- |
| Related Cards | `related-cards` |
| Cyan | `cyan` |

## Universal Editor fields

N/A (Document Authoring project)
