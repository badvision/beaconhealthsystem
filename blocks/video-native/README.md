# video-native

Custom **video** block. Purpose: Self-hosted video file (mp4/webm) played with native browser controls.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: One row: link to the video file, optional poster picture, optional caption text. YouTube/Vimeo links fall back to an iframe.

## Supported variations

No variations.

## Wire Blocks

| Direction | Port | Value |
| --- | --- | --- |
| in | `consentState` | from `consent-1` (only the YouTube/Vimeo fallback iframe is gated) |
| out | `embedLoaded` | `{ url }` once the player loaded |

Registers as `video-native-<n>` (scripts/wiring.js `wiringHandle`; authored blocks get their final id after the wiring blocks exist, so ids owned by binding rows are skipped).

Consent gate (`scripts/consent.js`): marketing embeds (YouTube, Vimeo, Facebook, Blackbaud,
Google Docs/Sheets/Drive/Calendar) wait behind a "Load content" placeholder only after an
explicit decline (`consent-1` emits `{ decided: true }` without `marketing`, e.g.
`?consent=decline`). The stand-in consent check's default is not a decision, so embeds load as
before; an embed without the `consent-1.consentState` wire also loads as before. Functional
embeds (Google Maps, same-site, other hosts) always load.

## Universal Editor fields

N/A (Document Authoring project)
