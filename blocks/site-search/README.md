# site-search

Custom **custom** block. Purpose: Yext Answers site search: a search box that runs universal (or vertical) queries and lists results, reading the query from ?query=..

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: Optional intro row (heading/text). Config rows (key | value): API Key, Experience Key (default beacon_health_answers), Vertical Key (optional), Locale, Version, Endpoint, Limit, Placeholder, Button Label, Results Page (path; when set and not the current page the box submits there), Empty Message, Error Message, Loading Message, Count Message..

## Supported variations

No variations.

## Wire Blocks

**DEPRECATED** (Phase B). Replaced by `search-box` + `search-results` wired by `filterState`
(urlSync `q,page`; `?query=` still restores the search). This block has no ports and is kept
only so authored pages render until Phase C replaces it. The only authored instance, on
`/elkhart-general-emergency-department`, submits to the external results page; Phase C emits a
`search-box` with `resultsPage: https://search.beaconhealthsystem.org/` there. Retire the block
after Phase C.
While it is on a page it covers one `search-box` and one `search-results` binding row (wiring
dedupe, docs/wiring.md), so a published wiring sheet never doubles the search.

## Universal Editor fields

N/A (Document Authoring project)
