# library-index

Custom **custom** block. Purpose: Health Library home and section hubs: intro, the A–Z article list of a section (letter bar + cards of title and teaser; choosing a letter shows only that letter, choosing it again shows all), links to the other sections and the terms-of-use note. It never embeds or scripts third-party content (no iframes, no remote scripts).

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Rows:

| Row | Cells | Renders |
| --- | --- | --- |
| Intro | heading / text | intro |
| `Filter` | `Filter` \| label (e.g. *Browse by First Letter*) | label of the letter bar |
| Letter group | letter (e.g. `A`) \| bulleted list; each item is a link (the article) followed by its teaser | one A–Z group and its letter button |
| Links | links, optionally each with a short description | section links |
| Terms | link to `/library/terms-of-use` | footnote |

Iframes, scripts and embeds are dropped. Articles stay on the original site until the health library itself is migrated (phase 2); the lists were restored on 2026-12-14.

## Supported variations

No variations.

## Universal Editor fields

N/A (Document Authoring project)
