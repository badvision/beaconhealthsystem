# event-filter

Custom **wiring** block. Purpose: the events calendar toolbar: keyword search, Past/Upcoming
toggle, date range, Event Category / Venues / Day / Time / City filters and the Subscribe to
calendar links. Owns the events `filterState`; the list is `event-list`. Split out of the
combined event-list (Wire Blocks Phase B).

## Authoring (Document Authoring)

Model: `wiring`, created from a `/config/wiring.json` binding row (not authored as a table).
A block table with the same key/value rows also works.

| Binding column (config row) | Meaning |
| --- | --- |
| `source` | Events index or sheet (default `/events/query-index.json`); filter options come from it |
| `sheet` | Sheet name of a multi-sheet source |
| `fallback` | Sheet read when the index 404s or is empty (default `/events/events-index.json`, generated from the imported events; on localhost `/content/events/events-index.json` first); `off` disables it |
| `facets` | Filters to offer, comma list of `category,venue,day,time,city` (default: all that have data) |
| `subscribe` | Calendar links: `Label\|url` items separated by `;` or new lines, a JSON array of `{label,url}`, or authored links |
| `pastToggle` / `dateRange` | `off` hides the Past events toggle / the date range |
| `searchPlaceholder`, `buttonLabel`, `title` | Labels (default "Search for events", "Find Events", "Filters") |
| `category` `venue` `organizer` `series` `city` | Locked pre-filters (normally set on the wired event-list row instead, see below) |

Locked pre-filters: dimensions set in the binding row of a wired `event-list` (e.g. venue
pages `venue: {meta:venue}`) or in this row are not offered as filters, and the remaining
options are computed from the events those locks allow.

## Wire Blocks

| Direction | Port | Value |
| --- | --- | --- |
| out | `filterState` | `{ q, facets: {category, venue, city, day, time}, past: "1"\|"", from, to: "YYYY-MM-DD"\|"", page: n\|"", sort }` → `event-list-<n>.filterState` |
| in | `pageChange` | `{ page }` from the list (paging); re-emitted in `filterState` so the page is URL-synced |
| in | `prefill` | `{ q, category, venue, city, day, time }` sets the filter |

Registers as `event-filter-<n>` (scripts/wiring.js `wiringHandle`; authored blocks get their final id after the wiring blocks exist, so ids owned by binding rows are skipped).

**urlSync** (on the `filterState` wire): `q,category,venue,city,day,time,from,to,past,page`.
The bus `hydrateFromUrl` restores the state from these params (block URL reader,
`scripts/events.js` `EVENT_SCHEMA`). Legacy params map to them and are dropped from the URL
once mapped: `tribe-bar-search` → `q`, `eventDisplay=past` → `past=1`, `tribe-bar-date` →
`from`, `tribe_eventcategory` / `tribe-events-cat` → `category`, `tribe_venue` → `venue`. The
combined event-list's `?q ?category ?venue ?city ?past=1` are already canonical.

Layout: when `event-filter` and `event-list` share one wiring section (same `placement` and
`section`), the section becomes the calendar grid on desktop: filters left (224px), list right.

## Supported variations

No variations.

## Universal Editor fields

N/A (Document Authoring project)
