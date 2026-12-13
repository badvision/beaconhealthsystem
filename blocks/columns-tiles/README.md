# columns-tiles

Custom **columns** block. Purpose: Coloured content tiles: default arranges each row as a band of tiles (mission/values), mosaic staggers tiles into two independent columns with images, videos, headings and buttons..

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: One or more rows; every cell is one tile. Default: each row is a band, a two-tile band makes the first tile wider. mosaic: cell N of every row stacks into column N with the second column staggered. A lone video link becomes a player; a rule (---) inside a tile draws a divider..

## Supported variations

| Variation | Option class |
| --- | --- |
| Mosaic | `mosaic` |

## Wire Blocks

| Direction | Port | Value |
| --- | --- | --- |
| in | `consentState` | from `consent-1`: inline YouTube/Vimeo videos are consent-gated |
| out | `embedLoaded` | `{ url }` once a video iframe loaded |

Registers as `columns-tiles-<n>` **only when it holds a video**; it does not export `wiringPorts`, so the Studio palette does not list every instance.

Consent gate (`scripts/consent.js`): marketing embeds (YouTube, Vimeo, Facebook, Blackbaud,
Google Docs/Sheets/Drive/Calendar) wait behind a "Load content" placeholder only after an
explicit decline (`consent-1` emits `{ decided: true }` without `marketing`, e.g.
`?consent=decline`). The stand-in consent check's default is not a decision, so embeds load as
before; an embed without the `consent-1.consentState` wire also loads as before. Functional
embeds (Google Maps, same-site, other hosts) always load.

## Universal Editor fields

N/A (Document Authoring project)
