# news-filter

Custom **wiring** block. Purpose: keyword search plus Category / Tag / Author filters for a
news listing. Owns the news `filterState`; the list is `article-list`.

## Authoring (Document Authoring)

Model: `wiring`, created from a `/config/wiring.json` binding row.

| Binding column (config row) | Meaning |
| --- | --- |
| `index`, `sheet` | Query index for the filter options (default `/query-index.json`) |
| `fallback` | Sheet read when the index 404s or is empty (default `/news/news-index.json`, generated from the imported posts; on localhost `/content/news/news-index.json` first); `off` disables it |
| `path`, `template` | Scope, as on article-list (default path `/news/`) |
| `facets` | Filters to offer: comma list of `category,tag,author` (default `category,author`) |
| `maxOptions` | Options per filter, most frequent first (default 40) |
| `searchPlaceholder`, `buttonLabel`, `resetLabel`, `<facet>Label`, `<facet>AllLabel` | Labels |
| `category` `tag` `author` | Locked pre-filters (normally on the wired article-list row) |

## Wire Blocks

| Direction | Port | Value |
| --- | --- | --- |
| out | `filterState` | `{ q, facets: {category, tag, author}, page: n\|"", sort }` → `article-list-<n>.filterState` |
| in | `pageChange` | `{ page }` from article-list; re-emitted in `filterState` |
| in | `prefill` | `{ q, category, tag, author }` sets the filter |

Registers as `news-filter-<n>` (scripts/wiring.js `wiringHandle`; authored blocks get their final id after the wiring blocks exist, so ids owned by binding rows are skipped).

**urlSync**: `q,category,tag,author,page`. Legacy params (`scripts/news.js` `NEWS_SCHEMA`):
`s` → `q`, `paged` → `page`, `category_name` → `category`, `author_name` → `author`; the
article-list's own `?q ?category ?tag ?author ?page` are canonical.

## Supported variations

No variations.

## Universal Editor fields

N/A (Document Authoring project)
