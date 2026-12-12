# columns-media

Custom **columns** block. Purpose: Image/video and text split layout (hero-like intros, sidebars, quotes, collages, award logos, stat lists) with many colour/layout options..

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: One or more rows, each with 2+ cells. A cell holding only picture(s) or a lone video link (YouTube, Vimeo, .mp4) becomes the media column; other cells are text columns. Several pictures in one cell form a collage grid. Sidebar options make the first cell wide and the last a narrow aside..

## Supported variations

| Variation | Option class |
| --- | --- |
| Dark | `dark` |
| Intro | `intro` |
| Sidebar | `sidebar` |
| Light | `light` |
| Red | `red` |
| Shadow | `shadow` |
| Collage | `collage` |
| Sidebar Light | `sidebar-light` |
| Image | `image` |
| Sidebar 2 | `sidebar-2` |
| Outlined | `outlined` |
| Background | `background` |
| Sidebar Cyan | `sidebar-cyan` |
| Sidebar 3 | `sidebar-3` |
| Sidebar 4 | `sidebar-4` |
| Collage Red | `collage-red` |
| Sidebar Red | `sidebar-red` |
| Yellow | `yellow` (light-green tint panel) |
| Sidebar Left | `sidebar-left` (narrow media column first) |
| Small Image | `small-image` (a lone small image keeps its own size) |
| Center Image | `center-image` (a lone image narrower than its column is centred) |

## Wire Blocks

| Direction | Port | Value |
| --- | --- | --- |
| in | `consentState` | from `consent-1`: inline YouTube/Vimeo videos are consent-gated |
| out | `embedLoaded` | `{ url }` once a video iframe loaded |

Registers as `columns-media-<n>` **only when it holds a video**; it does not export `wiringPorts`, so the Studio palette does not list every instance.

Consent gate (`scripts/consent.js`): marketing embeds (YouTube, Vimeo, Facebook, Blackbaud,
Google Docs/Sheets/Drive/Calendar) wait behind a "Load content" placeholder only after an
explicit decline (`consent-1` emits `{ decided: true }` without `marketing`, e.g.
`?consent=decline`). The stand-in consent check's default is not a decision, so embeds load as
before; an embed without the `consent-1.consentState` wire also loads as before. Functional
embeds (Google Maps, same-site, other hosts) always load.

## Universal Editor fields

N/A (Document Authoring project)
