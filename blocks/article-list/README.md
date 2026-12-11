# article-list

Custom **custom** block. Purpose: Query-index driven, filterable (category/tag/author) news listing with pagination; replaces tag/category/author archive pages and powers the news landing, archive and recent-stories strips..

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: Optional key/value config rows (two cells): Index (default /query-index.json), Sheet, Path (path prefix(es), default /news/), Template, Category, Tag, Author, Page Size, Pagination (off to disable), Excerpt (yes), Show Author (yes), Tabs (comma list of categories for the tabs option), Empty Text, Error Text. Any other row is authored content: a single-link row becomes the footer link (e.g. View Archive); other rows become the intro heading/text, or the sidebar for featured-sidebar. URL params ?category= ?tag= ?author= ?q= ?page= override config. Index columns used: path, title, image, description, date (or publicationDate/publication-date/published/lastModified), author, category/categories, tags, template..

## Supported variations

| Variation | Option class |
| --- | --- |
| Alt | `alt` |
| Tabs | `tabs` |
| Date Badge Excerpt | `date-badge-excerpt` |
| Featured Sidebar | `featured-sidebar` |

## Universal Editor fields

N/A (Document Authoring project)
