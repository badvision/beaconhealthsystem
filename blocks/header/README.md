# header

Site header. Purpose: renders the nav fragment (`/nav.plain.html`, local `/content/nav.plain.html`
first): brand, search form, tools (incl. Set My Location), navigation links, location prompt.

## Authoring (Document Authoring)

Model: `fragment` (the `nav` document). Sections in order: brand, search (link = form action,
text = placeholder, optional second paragraph = mobile placeholder), tools list (an item without
a link becomes the Set My Location button), navigation links, location prompt copy (heading,
description, input placeholder, button label).

## Wire Blocks

| Direction | Port | Value |
| --- | --- | --- |
| out | `location` | `{ zip }` the visitor ZIP: restored from localStorage `beacon-location-zip` and emitted once on load, then on every change |
| out | `searchQuery` | `{ q }` the search form, **only when this page wires it** (e.g. to `search-box-1.searchQuery`); otherwise the form submits to the external search with `?query=` as before |
| out | `submitted` | `{ form: 'search', q }` or `{ form: 'location', zip }` |
| in | `location` | `{ zip }` from another block (location-personalize): persisted, shown in the Set My Location label and re-emitted on `location` (the header is the location hub) |
| in | `prefill` | `{ q }` fills the search box, `{ zip }` the location dialog |

Always `header-1` (the header is the first block in document order). Replaces the
`beacon:location-change` window event; the localStorage key stays as state, not transport.

## Supported variations

No variations.

## Universal Editor fields

N/A (Document Authoring project)
