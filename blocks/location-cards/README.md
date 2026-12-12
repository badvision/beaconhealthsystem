# location-cards

Custom **custom** block. Purpose: Lists Beacon locations as cards (photo, name, street, open status, phone, address, Learn More / Get Directions) in a horizontally scrolling carousel, filled live from the Yext Answers API with authored cards as fallback..

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: Optional config rows (two cells: key | value): API Key, Experience Key, Vertical Key (default locations), Locale, Version, Endpoint, Limit, Query, Filters (Yext filter JSON), Learn More Label, Empty Message. Then zero or more static card rows: cell 1 image (optional), cell 2 location name (link), street heading, hours text, phone link, address, CTA link..

## Supported variations

No variations.

## Wire Blocks

| Direction | Port | Value |
| --- | --- | --- |
| in | `location` | `{ zip }` from `header-1`: cards re-ordered nearest-first |

Registers as `location-cards-<n>` (scripts/wiring.js `wiringHandle`; authored blocks get their final id after the wiring blocks exist, so ids owned by binding rows are skipped).

Each card's ZIP comes from its Yext `address.postalCode` or the authored address text. Ordering
is a ZIP-proximity approximation (`scripts/location.js`: same ZIP, same 3-digit sectional
centre, numeric distance; no geocoder); an empty ZIP restores the authored/Yext order. The Yext
data source is unchanged.

## Universal Editor fields

N/A (Document Authoring project)
