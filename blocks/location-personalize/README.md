# location-personalize

Custom **custom** block. Purpose: Set My Location panel: the visitor enters a 5-digit ZIP that is stored locally (localStorage beacon-location-zip) and broadcast as a beacon:location-change window event so other blocks can personalize..

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: Row 1: heading + intro text (with privacy policy link). Optional config rows (key | value): Placeholder, Button, Current Label, Change Label, Clear Label, Error Message, Saved Message, Storage Key..

## Supported variations

No variations.

## Wire Blocks

| Direction | Port | Value |
| --- | --- | --- |
| out | `location` | `{ zip }` the ZIP saved or cleared here; wire it to `header-1.location` |
| out | `submitted` | `{ zip }` the ZIP form was submitted (or cleared) |
| in | `location` | `{ zip }` the page ZIP from `header-1`, shown as "Your location" |
| in | `prefill` | `{ zip }` fills the ZIP field |

Registers as `location-personalize-<n>` (scripts/wiring.js `wiringHandle`; authored blocks get their final id after the wiring blocks exist, so ids owned by binding rows are skipped).

Replaces the `beacon:location-change` window event. The ZIP stays persisted in localStorage
`beacon-location-zip` (state, not transport): the panel shows the saved ZIP on load even
without wiring. Without the wires a new ZIP reaches the header and the other blocks on the next
page load.

## Universal Editor fields

N/A (Document Authoring project)
