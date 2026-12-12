# venue-details

Custom **custom** block. Purpose: Event venue address with directions/website links, optional static map image and optional video.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: rows of one cell each: address text; links (Get Directions, venue website, tel:); optional map image (wrap with a link to open the map); optional YouTube/Vimeo link that is embedded lazily.

## Supported variations

No variations.

## Wire Blocks

| Direction | Port | Value |
| --- | --- | --- |
| in | `consentState` | from `consent-1`: inline YouTube/Vimeo videos are consent-gated |
| out | `embedLoaded` | `{ url }` once a video iframe loaded |

Registers as `venue-details-<n>` **only when it holds a video**; it does not export `wiringPorts`, so the Studio palette does not list every instance.

Consent gate (`scripts/consent.js`): marketing embeds (YouTube, Vimeo, Facebook, Blackbaud,
Google Docs/Sheets/Drive/Calendar) wait behind a "Load content" placeholder only after an
explicit decline (`consent-1` emits `{ decided: true }` without `marketing`, e.g.
`?consent=decline`). The stand-in consent check's default is not a decision, so embeds load as
before; an embed without the `consent-1.consentState` wire also loads as before. Functional
embeds (Google Maps, same-site, other hosts) always load.

## Universal Editor fields

N/A (Document Authoring project)
