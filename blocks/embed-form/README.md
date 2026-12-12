# embed-form

Custom **embed** block. Purpose: Embeds a third-party hosted form (donation, registration) in an iframe, optionally beside an image and heading.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: Rows/cells in any order: optional picture, optional heading and intro text, and a link to the hosted form URL (a bare URL link is preferred). The form link is replaced by the lazy-loaded iframe plus an "Open the form" fallback link.

## Supported variations

| Variation | Option class |
| --- | --- |
| Alt | `alt` |

## Wire Blocks

| Direction | Port | Value |
| --- | --- | --- |
| in | `consentState` | from `consent-1` (Blackbaud and Google forms are marketing) |
| out | `embedLoaded` | `{ url }` once the form script / iframe loaded |

Registers as `embed-form-<n>` (scripts/wiring.js `wiringHandle`; authored blocks get their final id after the wiring blocks exist, so ids owned by binding rows are skipped).

Consent gate (`scripts/consent.js`): marketing embeds (YouTube, Vimeo, Facebook, Blackbaud,
Google Docs/Sheets/Drive/Calendar) wait behind a "Load content" placeholder only after an
explicit decline (`consent-1` emits `{ decided: true }` without `marketing`, e.g.
`?consent=decline`). The stand-in consent check's default is not a decision, so embeds load as
before; an embed without the `consent-1.consentState` wire also loads as before. Functional
embeds (Google Maps, same-site, other hosts) always load.

No `prefill` / `submitted` ports: third-party hosted forms (Blackbaud Online Express, iframes)
cannot be prefilled or observed from the page. The "Open the form" fallback link always stays.

## Universal Editor fields

N/A (Document Authoring project)
