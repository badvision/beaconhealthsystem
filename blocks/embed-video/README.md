# embed-video

Custom **embed** block. Purpose: Embeds a YouTube/Vimeo video or another iframe-able URL (e.g. a published Google Sheet) with optional heading, copy and buttons.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: Media row: link to the video/embed URL, optional poster picture (click to play). Rows above the media row render as a header above it; rows/cells after it render as copy below (heading, text, buttons).

## Supported variations

| Variation | Option class |
| --- | --- |
| Boxed | `boxed` |
| Background | `background` |
| Boxed Grey | `boxed-grey` |

## Wire Blocks

| Direction | Port | Value |
| --- | --- | --- |
| in | `consentState` | `{ consented, decided, categories, source }` from `consent-1` |
| out | `embedLoaded` | `{ url }` once the iframe loaded |

Registers as `embed-video-<n>` (scripts/wiring.js `wiringHandle`; authored blocks get their final id after the wiring blocks exist, so ids owned by binding rows are skipped).

Consent gate (`scripts/consent.js`): marketing embeds (YouTube, Vimeo, Facebook, Blackbaud,
Google Docs/Sheets/Drive/Calendar) wait behind a "Load content" placeholder only after an
explicit decline (`consent-1` emits `{ decided: true }` without `marketing`, e.g.
`?consent=decline`). The stand-in consent check's default is not a decision, so embeds load as
before; an embed without the `consent-1.consentState` wire also loads as before. Functional
embeds (Google Maps, same-site, other hosts) always load.

## Universal Editor fields

N/A (Document Authoring project)
