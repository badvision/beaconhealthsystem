# search-results

Custom **wiring** block. Purpose: Yext Answers results (universal, or vertical with paging)
for the query of a wired `search-box`.

## Authoring (Document Authoring)

Model: `wiring`, created from a binding row.

| Binding column (config row) | Meaning |
| --- | --- |
| `apiKey`, `experienceKey` (default `beacon_health_answers`), `verticalKey`, `locale`, `version`, `endpoint`, `limit` (default 20) | Yext Answers settings (`scripts/yext.js`) |
| `loadingMessage`, `emptyMessage` (`{query}`), `errorMessage`, `countMessage` (`{count}`, `{query}`) | Status messages |

## Wire Blocks

| Direction | Port | Value |
| --- | --- | --- |
| in | `filterState` | `{ q, page }`; an empty `q` clears the results |
| out | `selectedItem` | `{ id, title, url, record }` when a result link is opened |
| out | `pageChange` | `{ page }` (vertical searches only; wire it back to the search box) |

Registers as `search-results-<n>` (scripts/wiring.js `wiringHandle`; authored blocks get their final id after the wiring blocks exist, so ids owned by binding rows are skipped).

No URL params of its own: the search box's wire syncs `q,page`.

## Supported variations

No variations.

## Universal Editor fields

N/A (Document Authoring project)
