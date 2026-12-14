# article-list

Custom **custom** block. Purpose: Query-index driven, filterable (category/tag/author) news listing with pagination; replaces tag/category/author archive pages and powers the news landing, archive and recent-stories strips..

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: Optional key/value config rows (two cells): Index (default /query-index.json), Fallback (sheet read when the index 404s or is empty, default /news/news-index.json generated from the imported posts; off disables), Sheet, Path (path prefix(es), default /news/), Template, Category, Tag, Author, Page Size, Pagination (off to disable), Excerpt (yes), Show Author (yes), Tabs (comma list of categories for the tabs option), Empty Text, Error Text. Any other row is authored content: a single-link row becomes the footer link (e.g. View Archive); other rows become the intro heading/text, or the sidebar for featured-sidebar. URL params ?category= ?tag= ?author= ?q= ?page= override config. Index columns used: path, title, image, description, date (or publicationDate/publication-date/published/lastModified), author, category/categories, tags, template..

## Supported variations

| Variation | Option class |
| --- | --- |
| Alt | `alt` |
| Tabs | `tabs` |
| Date Badge Excerpt | `date-badge-excerpt` |
| Featured Sidebar | `featured-sidebar` |

## Wire Blocks

| Direction | Port | Value |
| --- | --- | --- |
| in | `filterState` | from `news-filter-<n>`: `{ q, facets: {category, tag, author}, page }` |
| out | `pageChange` | `{ page }` when the visitor pages (wire back to the filter for URL sync) |

Registers as `article-list-<n>` (scripts/wiring.js `wiringHandle`; authored blocks get their final id after the wiring blocks exist, so ids owned by binding rows are skipped).

- Without wiring (the standalone strips such as "Recent news and inspiring stories", archives,
  tag/category/author pages) the block behaves as before: config first, URL params `?category
  ?tag ?author ?q ?page` override, paging uses its own `?page=` links. The URL-param filtering is
  **deprecated** as a filter UI (kept for back-compat); new filter UIs use news-filter.
- Once a `filterState` arrives it follows the filter (and stops reading the URL itself); its
  config `category` / `tag` / `author` stay locked pre-filters. Paging emits `pageChange` when
  that port is wired, else keeps its own `?page=` links.
- Binding rows have no content rows: `heading` (+ `headingLevel`, default 3) adds the intro
  heading and `moreLink` + `moreLabel` the footer link (e.g. "View Archive"). For
  `featured-sidebar`, `sidebar: <style>` takes the content of the first authored section
  styled `<style>` into the sidebar and removes that section (/news: `news-sidebar`, the
  "Media Resources" links stay authored on the page).
- **Dedupe**: an authored paged list covers one `news-filter` and one `article-list` binding
  row; an authored strip (`Pagination: off` / tabs) covers one strip row (`pagination: off`).
  The block stamps `data-shape` (`list`/`strip`); see docs/wiring.md.

## Universal Editor fields

N/A (Document Authoring project)
