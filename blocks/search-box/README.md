# search-box

Custom **wiring** block. Purpose: the Yext Answers keyword box ("How can we help? Ask
Beacon."). Results are `search-results`. Split from the combined `site-search` block.

## Authoring (Document Authoring)

Model: `wiring`, created from a binding row. Optional intro rows when authored as a table.

| Binding column (config row) | Meaning |
| --- | --- |
| `placeholder`, `buttonLabel` | Labels |
| `resultsPage` | Submit to another page instead (GET), e.g. the external `https://search.beaconhealthsystem.org/` |
| `queryParam` | Param for `resultsPage` (default `q` on this site, `query` on another host) |

## Wire Blocks

| Direction | Port | Value |
| --- | --- | --- |
| out | `filterState` | `{ q, facets: {}, page, sort }` → `search-results-<n>.filterState` |
| in | `searchQuery` | `{ q }` from `header-1` (the header search on this page) |
| in | `prefill` | `{ q }` fills the box without searching |
| in | `pageChange` | `{ page }` from search-results |

Registers as `search-box-<n>` (scripts/wiring.js `wiringHandle`; authored blocks get their final id after the wiring blocks exist, so ids owned by binding rows are skipped).

**urlSync**: `q,page`. Legacy `?query=` (combined site-search, header search, external results
page) maps to `q` and is dropped once mapped.

## Supported variations

No variations.

## Universal Editor fields

N/A (Document Authoring project)
