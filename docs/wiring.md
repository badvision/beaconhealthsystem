# Wire Blocks — Beacon operating notes

Runtime, overlay and Studio adapted from
[badvision/smb-eds-template](https://github.com/badvision/smb-eds-template) (its `AGENTS.md` §2–§6).
This page covers what is different on Beacon and how to operate it. Phase A built the runtime
and tooling; Phase B put the interacting blocks on the bus (see [Blocks on the bus](#blocks-on-the-bus-phase-b));
Phase C moved the dynamic blocks out of the pages into the wiring sheet (see
[Phase C: content and sheet](#phase-c-content-and-sheet)).

## Files

| File | Role |
| --- | --- |
| `scripts/block-bus.js` | Pub/sub runtime (`window.hlx.blockBus`) plus the pure matching helpers (page/template matching, `{meta:}`, ids, wiring fetch). Has no side effects on import beyond publishing the bus object, which does nothing until something uses it. |
| `scripts/wiring.js` | Page glue. Creates wiring blocks as real EDS blocks, assigns ids to authored blocks, registers blocks with the bus, fetches the sheet once, and listens for the Sidekick toggle. |
| `scripts/scripts.js` | Calls the glue during page load (see [Page lifecycle](#page-lifecycle)). |
| `scripts/wiring-control.js` | The floating **Wire Blocks** pill (Shadow DOM, only in authoring contexts). |
| `tools/sidekick/wiring/` | The overlay (`wiring-overlay.js`), the Studio palette (`index.html`, `wiring-palette.js`), shared logic and canvas (`wiring-studio.js`) and the tool styles (`wiring.css`). |
| `tools/sidekick/config.json` | Sidekick plugins **Wire Blocks** (event `wiring-toggle`) and **Wiring Studio** (palette). |
| `tools/wiring-auth/` | DA app that passes the author's sign-in token back to the Studio. |
| `content/config/wiring.json` | Local copy of the DA sheet `config/wiring`. `content/` is the content store, not git. Written by the generator below; keep it identical to the DA source. |
| `tools/importer/wiring/` | Importer side (Phase C): `slot.js` (wiring slots the parsers emit instead of block tables) and `gen-wiring.mjs` (builds the sheet from the page reports + content). |
| `tools/importer/transformers/beacon-wiring.js` | Removes the slots from the page, records them in the page report, adds `Template` / `Venue` / `Organizer` / `Series` metadata. |
| `test/*.test.js` | `node --test` suites. |

`.hlxignore` hides only `tools/importer/`, so `/tools/sidekick/**` and `/tools/wiring-auth/**`
are served. `test/` and `*.md` remain unserved.

## Wiring model

`/config/wiring.json` is a Helix multi-sheet (`:type: multi-sheet`, `:names: [wires, bindings]`).
In DA it is one sheet document, `config/wiring`, with two tabs named exactly `wires` and
`bindings`. The first row of each tab holds the column headers. The sheet loads on every page,
so keep it small: use one template or glob row for many pages, and add page-specific rows only
when a page needs its own config.

### `bindings` — which blocks a page gets and their config

| Column | Meaning |
| --- | --- |
| `page` | Exact path (`/events`), `*` or empty (every page), or a glob in which `*` matches any characters (`/news/*` matches every page under `/news/` but not `/news` itself). Paths are normalized: query, hash, `.html` and a trailing `/` are dropped, `/index` is the same page as `/`, and on localhost a leading `/content` is dropped. |
| `template` | Optional. Comma-separated values matched against the page's `template` metadata (`<meta name="template">`, e.g. `news-article`). Matching ignores case and treats spaces as dashes (`News Article` matches `news-article`). A row with a template never matches a page that has no template. When both `page` and `template` are set, both must match. |
| `blockId` | `<block-name>-<n>`, e.g. `event-list-1`. The block name selects `blocks/<name>/`. |
| `placement` (or `insertAfter`) | Where the block's new section goes; see [Placement](#placement). If both columns are set, `placement` wins. |
| `section` | Optional section style(s) for the new section, written as a section-metadata `style` (e.g. `light-gray`). |
| `classes` | Optional block options (extra classes), e.g. `compact` or `two-up`. |
| anything else | Per-block config, passed to the block unchanged. Values may contain `{meta:<name>}`; see [`{meta:}`](#meta-values). |

Which row applies:

- If several rows match the same `blockId` on a page, the most specific one wins: an exact page
  beats a glob, a glob with a longer literal prefix beats a shorter one, a glob beats "every page",
  and a `template` restriction only breaks ties. The winning row keeps its own position in the
  sheet.
- **Cancel row (Beacon).** A winning row whose `placement` (or `insertAfter`) is `off`
  (also `none`, `skip`) removes that `blockId` from the page: the way to make an exception to
  a template or glob row, e.g. `page: /library, blockId: article-list-1, placement: off`
  (`isCancelRow` in `scripts/block-bus.js`). The bus has no binding for a cancelled id.
- Sheet order is layout order for rows that share a placement.

### `wires` — how blocks talk

`page`, `template` (both matched as above), `sourceBlock`, `sourcePort`, `targetBlock`,
`targetPort`, `transform` and `urlSync`. These work as in the template:

- `transform` is `passthrough`/empty, or `map:a->b,c->d` to rename fields. A field missing from
  the value is looked up in `value.record`.
- `urlSync` is a comma-separated list of query params to mirror with `history.replaceState`.
  Empty values remove their param. When every managed param is empty the URL has no dangling `?`.

### Placement

Placement is resolved against `<main>`:

- `end`, empty, an unknown value, an index out of range, or an anchor that is not found: append at
  the end of `<main>`.
- `start`: before the first section.
- An integer `k` (the template's `insertAfter`): after authored child `k`. The authored children
  are `main`'s children captured at the very start of `loadEager`, so they include the site-notice
  strip that is later moved above the header. An index that points at a section no longer in
  `<main>` falls back to `start`.
- `before:<style>` / `after:<style>`: before or after the first **authored** section whose class
  list or section-metadata `style` includes `<style>`. Sections created by wiring are never used
  as anchors. Both section shapes are handled:
  - undecorated: `style` read from the section-metadata block;
  - decorated or loaded: classes, which also covers block containers such as
    `after:breadcrumbs-container`.

  Example: `before:pale-blue` puts the block above "Related Information".

Rows with the same placement and the same `section` value share one new section, in sheet order.
Otherwise each group gets its own section, and groups at the same anchor follow sheet order.

### Dedupe with legacy blocks

Kept after Phase C: the local content is re-imported without the dynamic block tables, but the
DA copies of the pages keep them until they are uploaded again. The wiring sheet can go to DA
before (or without) the pages. So that a page is never shown twice, `instantiateWiringBlocks` skips a binding row
when the page already has an **authored** block that fills the same role
(`dedupeBindingRows` in `scripts/wiring.js`):

| Authored block on the page | Covers binding rows of |
| --- | --- |
| any block `X` | `X` |
| `site-search` (combined box + results) | `search-box`, `search-results` |
| `event-list`, combined (toolbar inside: an authored table without `Toolbar: off`) | `event-list`, `event-filter` |
| `event-list` with `Toolbar: off` | `event-list` |
| `event-list related-cards` | `event-list` rows with `classes: related-cards` only |
| `article-list`, paged (URL-param filters) | `article-list`, `news-filter` |
| `article-list` strip (`Pagination: off`, or the `tabs` option) | `article-list` rows with `pagination: off` / `classes: tabs` only |
| a newsletter signup link in default content (old DA pages, before Phase C) | `newsletter-signup` (`LEGACY_LINKS`) |

Rules:

- Counting: each authored block covers **one** row per role, rows take them in sheet order,
  and rows beyond the authored count are created. Blocks inside fragments in `<main>` count;
  header, footer and wiring sections do not. Positions are not compared: a page either still has its
  legacy blocks (old DA copy, all covered) or was re-imported without them (none covered).
- A skipped row creates nothing and takes no id, so the legacy block gets the plain
  `<name>-<n>` id (e.g. `event-list-1`). Wires to it are harmless: the combined blocks
  ignore `filterState` and keep their own URL handling, and article-list emits
  `pageChange` only after a `filterState` arrived.
- The covering block is stamped `data-wiring-covers="event-filter-1,event-list-1"` for
  debugging. `?wiring-dedupe=off` turns the rule off on a page (then both render).
- The bus still holds the skipped rows (`bus.binding(id)`), so the Studio lists them.
- Keep the rule while any DA page still carries its legacy block table (the local content
  was re-imported without them in Phase C; the DA copies change only when the pages are
  uploaded again). Pages without legacy blocks are unaffected (it is a no-op there). Old DA
  pages also lack the `Template` metadata (except news posts, event pages and the six blog
  posts), so template rows do not match them at all; glob and page rows do and are deduped.

### Block markup

Each binding row produces an authored-shape block, so existing key/value blocks work unchanged:

```html
<div data-wiring-section>                         <!-- a new section -->
  <div class="event-list compact" data-wiring-block-id="event-list-1">
    <div><div>page-size</div><div>6</div></div>    <!-- one row per config column -->
    <div><div>venue</div><div>Century Center</div></div>
  </div>
  <div class="section-metadata"><div><div>style</div><div>light-gray</div></div></div>
</div>
```

Config labels: camelCase column names become kebab-case (`pageSize` → `page-size`, which is
`readBlockConfig`'s key for an authored "Page Size" row). Names that contain spaces are kept
as-is. Object values are written as JSON, and empty values are skipped. aem.js then decorates the
section and block and `loadSection`/`loadBlock` load `blocks/<name>/<name>.js` **and
`<name>.css`**. Unlike the template there is no `styles/blocks.css`: per-block CSS stays in the
block folder.

### `{meta:}` values

`{meta:<name>}` in any config value is replaced with the page's metadata value, or an empty string
if the page has none. This runs both when the block is built and in `bus.binding(id)`. The
`page`, `template` and `blockId` columns are never touched. Example: one row
`page: /venue/*, template: venue-detail, blockId: event-list-1, venue: {meta:venue}` serves every
venue page.

### Block ids

- Wiring blocks keep the id from their binding row.
- Authored blocks are numbered `<name>-<n>` in document order across header, `main`, footer and
  fragments, skipping numbers already taken by wiring blocks (for example `header-1`, then
  `location-cards-2` when `location-cards-1` comes from wiring). The candidate id is stored in
  `data-wiring-id`, and once assigned it never changes. `section-metadata`, `metadata` and
  `fragment` are never numbered.
- An authored block becomes wireable, and is shown in the overlay, when it registers. There are
  two ways:
  - It takes a `wiringHandle(block, name, wiringPorts)` from `/scripts/wiring.js` in its
    `decorate` (Phase B; see [Writing a wired block](#writing-a-wired-block)). The handle
    registers the block (`registerWiringBlock`: stamps `data-wiring-block-id`, calls
    `bus.register`) once its id is final.
  - Its module exports `wiringPorts`. After the sections load, `registerAuthoredBlocks` picks it
    up from the module aem.js already imported, so there is no extra request.

### Bus behaviour (additions to the template)

- **State-like ports.** `on(id, port, fn)` immediately receives the latest value already delivered
  to that port. `start()` and `applyWiring()` replay the latest emitted value of every wired source
  port, so a header that emits `location` before the wiring applies (or before the target block
  loads) still reaches its targets.
- **`setWiring(json)`** applies the wiring silently. It runs as soon as the sheet arrives, so
  `onBinding(id, fn)` calls `fn` immediately for blocks decorated afterwards.
- **`start({ wiring })`** reuses the page's single fetch. If that payload is already applied it only
  replays values and re-hydrates from the URL, and binding handlers are not called a second time.
  `start({ wiring: null })` does nothing. Without the option, `start()` fetches only when the page
  has wired blocks.
- **`applyWiring(json)`** is the Studio save hook. It re-announces bindings, replays values and
  re-hydrates. **`reload()`** fetches the sheet again (repo copy first on localhost).
- `hydrateFromUrl` rebuilds `filterState` for blocks that output `filterState` and do not
  consume it, also for blocks that register after `start`. Default (template): `q` plus
  `facetColumns`. **Beacon:** a block can register its own URL reader with
  `bus.urlState(id, (params, bindingRow) => state)`; the split filter blocks use it to read
  paging, dates and legacy param names.
- **`wiresFrom(id, port)` / `wiresTo(id, port)`** list the page's wires (e.g. the header
  submits to the external search unless `searchQuery` is wired). **`whenStarted()`** resolves
  once `start()` ran; **`started`** tells whether it did.

## Page lifecycle

`scripts/scripts.js`:

1. **`loadEager`**: captures `main`'s authored children (for `insertAfter`), then runs unchanged.
   The first section loads with its LCP image, and nothing wiring-related happens yet.
2. **`loadLazy`**:
   1. `loadHeader`, then the authored sections (`loadSections`).
   2. `import('./wiring.js')`, which registers the `custom:wiring-toggle` capture listener, then
      fetches the wiring sheet **once**.
   3. `instantiateWiringBlocks`: the new sections are built and decorated through aem.js
      `decorateSections` (applied to the new section only) and `decorateBlocks`. The
      sidebar/right-sidebar grid is re-run (`decorateSidebarLayout` is idempotent and reads styles
      from classes and section metadata), and `blockBus.setWiring` is applied.
   4. `loadSections` again loads the wiring sections like authored ones.
   5. Footer, lazy styles, fonts.
   6. `startWiringBus`: `registerAuthoredBlocks`, then `blockBus.start({ wiring })`.
3. **`loadDelayed`**: imports `wiring-control.js` and mounts the pill.

If the sheet is missing or invalid the runtime gets `null` and does nothing. A failing block or
section is caught and logged; aem.js `loadBlock` logs a block whose module returns 404, and the
page still finishes.

Pages with no bindings make 4 small extra requests, all after the authored sections have loaded:
`/scripts/wiring.js`, `/scripts/block-bus.js`, the wiring sheet (fetched once) and
`/scripts/wiring-control.js`. Nothing else is created except the pill in authoring contexts. A
missing sheet (404) counts as empty wiring.

**Why after the authored sections.** On many Beacon pages the LCP element sits in the *second*
section (columns-media hero, article header), which loads in `loadLazy`. Phase A measured median
LCP over 27 runs per page with Playwright on localhost:

| Page | Original | Start the runtime after the LCP section | Final (after authored sections) |
| --- | --- | --- | --- |
| `/neurological-care` | 148 ms | 156 ms | 148 ms |
| News post | 152 ms | 160 ms | 148 ms |

The trade-off: wiring sections render after the authored sections plus one small fetch. Two
consequences follow:

- Placements above the fold (`start`, or right after the first section) appear late and shift
  the layout.
- If a wiring block is the main content of a page (e.g. `/events` in Phase C), revisit this,
  for example by prefetching the sheet.

## Wire Blocks overlay and pill

- **Sidekick:** the **Wire Blocks** plugin (dev/preview/live) toggles the overlay through
  `custom:wiring-toggle`. The **Wiring Studio** palette is available in edit/admin/preview/dev.
  The repo fallback is `tools/sidekick/config.json`. Production can register the same two
  records in the Configuration Service (tools.aem.live).
- **Pill: Beacon decision.** The template mounts the pill on every page. Beacon mounts it only on
  an authoring signal:
  - localhost or 127.0.0.1;
  - preview hosts (`*.aem.page`, `*.hlx.page`);
  - the `#wiring-overlay` deep link;
  - the Sidekick being present. If it appears later, `sidekick-ready` mounts the pill then.

  A visitor on `*.aem.live` or the production domain without Sidekick never sees it. A
  `data-wiring-hidden` attribute on `<html>` or `<body>` disables the pill everywhere. The pill
  lives in its own Shadow DOM, so no site CSS is involved.
- **Overlay:** draws one node per `[data-wiring-block-id]` over the live page plus the page's wires.
  It reads the wiring like the runtime does (repo copy first on localhost), uses the page path
  without `/content` and the page's `template` metadata. Opening it needs no sign-in, but saving
  does. Esc closes it, and the hash follows its state. **Palette** opens the Studio inside the
  overlay.
- Overlay and Studio CSS (`tools/sidekick/wiring/wiring.css`) is not site CSS: it is injected into
  the overlay's Shadow DOM and used by the palette page. It still passes `analyzeCss` with 0
  findings, but it is outside `npm run lint:css`.

## Wiring Studio (palette)

- Loads the previewed sheet (repo copy first on localhost) and the page HTML at the referrer
  path. From the page it takes the `template` metadata and the authored block names at section
  level; section classes and nested divs are ignored. It lists:
  - blocks from the binding rows, in sheet order;
  - `header`, the authored blocks and `footer`, in document order, when their module exports
    `wiringPorts`. They get the same ids as at runtime.
- The inspector shows a block's id and which page/template its row applies to, placement,
  section style, classes, every config column and an **Add setting** field. Editing a template or
  glob row changes it for every page that row matches.
- The smart-form **Fields** editor from the template is kept, but it appears only for
  `smart-form` blocks; Beacon forms use the forms plugin instead.

### Saving: requirements

- Saves go to the DA source, hlx5: `POST https://admin.da.live/source/badvision/beaconhealthsystem/config/wiring.json`
  (multipart `data`). Before writing, the Studio checks the current source and rebases your edits
  onto it, as in the template: a missing source asks before recreating it.
- After the save it triggers a preview with
  `POST https://admin.hlx.page/preview/badvision/beaconhealthsystem/main/*` and
  `{ paths: ['/config/wiring.json'] }`. Content preview does not depend on the ref, so the job
  always targets `main`. It also applies the saved payload to the page's bus.
- **Auth.** Inside a DA app host the DA SDK supplies the token. On preview or localhost, the
  Studio embeds the DA app
  `https://da.live/app/badvision/beaconhealthsystem/tools/wiring-auth/wiring-auth`
  (`?ref=…&origin=…&request=…`). That app is served from
  `https://{ref}--beaconhealthsystem--badvision.preview.da.live` and posts the author's token back
  to EDS and localhost origins only. Requirements:
  - **The app must exist on that ref.** Off EDS hosts (localhost, production domain) the
    org/site/ref default to `badvision/beaconhealthsystem/main`, so saving from localhost works
    only after this code is merged to `main`. On a branch preview host the ref is the branch.
  - **The author must be signed in to DA** and accept the one-time app trust prompt.
  - **Fallback:** an IMS client configured for the preview origin
    (`window.hlx.wiringImsClientId`). There is none today.
  - **Failure is loud.** An unauthenticated save fails with an explicit message (panel blocked,
    closed, timed out, or no IMS client) and never hangs on "Saving".

## Editing the wiring in DA (authors)

1. In da.live open (or create) the sheet `config/wiring` with two tabs named exactly `wires` and
   `bindings`. Header rows:
   - `wires`: `page | template | sourceBlock | sourcePort | targetBlock | targetPort | transform | urlSync`
   - `bindings`: `page | template | blockId | placement | section | classes | …config columns`
2. Preview the sheet. `/config/wiring.json` then serves the multi-sheet JSON.
3. Check that both sheets survived:
   `GET https://admin.da.live/source/badvision/beaconhealthsystem/config/wiring.json`, or open
   `/config/wiring.json` and confirm both `wires` and `bindings` keys. Browser edits can turn a
   multi-sheet into a single sheet; the runtime falls back for a single sheet, but the Studio
   expects both.
4. Or: open a page with the Sidekick, choose **Wire Blocks** or **Wiring Studio**, and edit
   there. This saves and previews for you.

Keep the repo copy (`content/config/wiring.json`) in step for local work. It is not uploaded
automatically. Uploading, previewing and publishing need an explicit request.

## Writing a wired block

```js
import { readBlockConfig } from '../../scripts/aem.js';
import { wiringHandle } from '../../scripts/wiring.js';

export const wiringPorts = { inputs: ['pageChange'], outputs: ['filterState'] };

export default function decorate(block) {
  const wire = wiringHandle(block, 'event-filter', wiringPorts);
  const config = readBlockConfig(block); // binding config rows, or authored rows
  wire.on('pageChange', ({ page }) => { /* … */ });
  wire.urlState((params) => stateFromParams(params, EVENT_SCHEMA));
  wire.emit('filterState', { q: '', facets: {}, page: '' });
}
```

Guidelines:

- Use `wiringHandle`, not `registerWiringBlock`, in `decorate`. Authored blocks decorate before
  the wiring sheet is fetched, so their `<name>-<n>` id is only final once the wiring blocks
  exist (ids owned by binding rows are skipped). The handle queues `on`/`emit`/`urlState` until
  `registerAuthoredBlocks` (before `bus.start`) assigns the id; the bus then replays the latest
  values along the wires. Blocks created from a binding row, or decorated after that sweep,
  register at once. (Registering in `decorate` with `registerWiringBlock` gave an authored
  event-list the id `event-list-1` of the binding row on the same page.)
- Keep the pure logic in exported functions or `/scripts/` modules and unit-test it under `test/`.
- Never import other blocks; shared code goes in `/scripts/`.
- Export `wiringPorts` even for blocks that use a handle, because the palette reads them.
  Exception: content blocks that only sometimes hold an embed (columns-media, columns-tiles,
  venue-details) register through the consent gate when they do, and do not export it.

## Blocks on the bus (Phase B)

### Ports

| Block | Id | Inputs | Outputs |
| --- | --- | --- | --- |
| header | `header-1` | `location` {zip}, `prefill` {q, zip} | `location` {zip}, `searchQuery` {q}, `submitted` |
| consent source (`scripts/consent.js`, drawn on `<footer>`) | `consent-1` | — | `consentState` {consented, decided, categories, source} |
| location-personalize | `location-personalize-<n>` | `location`, `prefill` {zip} | `location` {zip}, `submitted` {zip} |
| location-cards | `location-cards-<n>` | `location` | — |
| urgent-care-queue | `urgent-care-queue-<n>` | `location` | — |
| search-box (new) | `search-box-<n>` | `searchQuery` {q}, `prefill` {q}, `pageChange` | `filterState` |
| search-results (new) | `search-results-<n>` | `filterState` | `selectedItem` {id, title, url, record}, `pageChange` |
| event-filter (new) | `event-filter-<n>` | `pageChange`, `prefill` | `filterState` |
| event-list | `event-list-<n>` | `filterState` | `pageChange` {page} |
| news-filter (new) | `news-filter-<n>` | `pageChange`, `prefill` | `filterState` |
| article-list | `article-list-<n>` | `filterState` | `pageChange` {page} |
| newsletter-signup | `newsletter-signup-<n>` | `prefill` {first_name, last_name, email, zip} | `submitted` {status: 'handoff', action, data} |
| embed-video, embed-form, video-native | `<name>-<n>` | `consentState` | `embedLoaded` {url} |
| columns-media, columns-tiles, venue-details (only with a video) | `<name>-<n>` | `consentState` | `embedLoaded` {url} |

`filterState` is `{ q, facets: { <name>: string[] }, sort, page: n|'' , ...extra }`
(`scripts/filter-state.js`). The filter blocks own it; the lists treat their binding
pre-filters as locks; paging goes list → `pageChange` → filter → `filterState`, so `page` is in
the URL.

### urlSync params and legacy deep links

| Wire | urlSync | Legacy params mapped (then dropped from the URL) |
| --- | --- | --- |
| `search-box-n.filterState → search-results-n` | `q,page` | `query` |
| `event-filter-n.filterState → event-list-n` | `q,category,venue,city,day,time,from,to,past,page` | `tribe-bar-search`→q, `eventDisplay=past`→past=1, `tribe-bar-date`→from, `tribe_eventcategory`/`tribe-events-cat`→category, `tribe_venue`→venue (the combined list's `q category venue city past` are canonical) |
| `news-filter-n.filterState → article-list-n` | `q,category,tag,author,page` | `s`→q, `paged`→page, `category_name`→category, `author_name`→author |

### Decisions

- **Location.** The header is the hub: it restores the ZIP from localStorage
  `beacon-location-zip` (state) and emits it once; location-personalize sends a new ZIP to the
  header, which persists it and re-emits it. The `beacon:location-change` window event is
  gone. Consumers order nearest-first by ZIP proximity (no geocoder: same ZIP, same 3-digit
  sectional centre, numeric distance), from the Yext postal code, the authored address or the
  Directions link. cards-provider is **not** ZIP-aware (no location data in its cards), so it has
  no port.
- **Consent.** `consent.update` is replaced by `consent-1.consentState`, emitted before the bus
  starts (scripts.js) and again by `consent-check.js`. The stand-in check declines by default,
  but that default is **not a visitor decision** (`decided: false`): gated embeds load as
  before. An explicit decision (`?consent=decline`, `?consent=marketing,analytics`, or a future
  CMP calling `publishConsent(bus, state)`) gates them. Marketing: YouTube, Vimeo, Facebook,
  Blackbaud, Google Docs/Sheets/Drive/Calendar. Functional (always load): Google Maps, same-site
  and other hosts, self-hosted video. A marketing embed waits for the bus (max 3 s) before
  deciding, so a decision always arrives first; an embed without the consent wire loads as before.
- **Header search.** Emits `searchQuery` only when this page wires it; otherwise it submits to
  the external search (`?query=`) as before.
- **Forms.** The forms plugin `form` block (vendored, blocks/form) renders the newsletter
  (definition migrated from the SFMC page). SFMC is Web-to-Lead with reCAPTCHA, so submit hands
  off to the SFMC page (GET with the values), and the fallback link stays. Blackbaud / iframe
  forms (embed-form) cannot expose `prefill`/`submitted`. The ZIP form (location-personalize) and
  header search are small native forms with `prefill`/`submitted`.
- **Back-compat.** Authored site-search, combined event-list (toolbar inside) and
  article-list (URL-param filters) keep working without wiring and are marked deprecated in their
  READMEs. Binding rows for the split blocks are skipped on pages that still carry these legacy
  blocks ([dedupe](#dedupe-with-legacy-blocks)).

## Phase C: content and sheet

### What moved to the wiring sheet

| Block (authored before) | Created from the sheet now | Pages |
| --- | --- | --- |
| `article-list` "Recent news and inspiring stories" strip | `article-list-<n>` (`heading`, `path: /news/`, `pageSize: 6`, `pagination: off`) | every page that had it |
| `article-list featured-sidebar` (/news), `article-list date-badge-excerpt` (/news-archive) | `news-filter-1` + `article-list-1` in one section, wired | 2 |
| other `article-list` lists (2018 annual report, "Our work together", "News") | `article-list-1` page rows | 3 |
| combined `event-list` (/events, venue, organizer, series, flu clinic, Notre Dame) | `event-filter-1` + `event-list-1` in one section, wired; the lock (`venue`/`organizer`/`series`/`category`) on the list, the subscribe links on the filter | 68 |
| `event-list related-cards` (event pages) | `event-list-1` (`classes: related-cards`, `category`, `limit`) | 51 |
| `site-search` (/elkhart-general-emergency-department) | `search-box-1` (`resultsPage`, `placeholder`) | 1 |
| newsletter call to action (a lone link to the SFMC signup page) | `newsletter-signup-1` (`fallbackLabel` = the link text) right after its section | 6 |

Stays authored (static fallback content that a binding row cannot hold, wired by the global
wires): `location-cards`, `urgent-care-queue`, `location-personalize`, and every static block.
The newsletter link inside the hero-banner on /partner-of-notre-dame-athletics stays a link
(it is inside a block). No page on this site hosts search results (the results page is the
external Yext Answers site), so there are no `search-results` rows and no
`header-1.searchQuery` wire (that wire would stop the header from submitting to the external
search). Venue / organizer / series subscribe links: the four site-feed links (Google
Calendar, iCalendar, Outlook 365, Outlook Live) without the per-view Outlook `name` param,
so one row serves every such page; the per-view WordPress "Export .ics" endpoints are left out.

### How the importer produces it

1. The parsers of the moved blocks put a **wiring slot** (`tools/importer/wiring/slot.js`)
   where the block table was: the block names and their config.
2. `beacon-wiring` (afterMetadata) removes each slot. A section that only held the slot is
   dropped (contents, section metadata, one break). It records the slot in the page report
   (`tools/importer/reports/<path>.report.json`, `wiringVersion: 1`, `wiring: [{ at, side,
   style, blocks }]`): the new section goes after section `at` of the final page and takes
   the `style` of the section the slot was in. A news strip whose section only had one more
   link paragraph (homepage "News and Media Center") takes it as `moreLink` / `moreLabel`.
   The /news "Media Resources" sidebar stays authored in its own section styled
   `news-sidebar`; the list's `sidebar: news-sidebar` takes it into its sidebar.
3. It adds `Template` (the import template) to every page and `Venue` / `Organizer` /
   `Series` on those pages (read by `{meta:}` rows).
4. `node tools/importer/wiring/gen-wiring.mjs .` writes `content/config/wiring.json`:
   - placement per slot, most robust first: `before:pale-blue` (above "Related Information"),
     `end`, `before:<style>` / `after:<style>` on a style that first occurs there, else the
     section index;
   - ids `<name>-<n>` per page in slot order; config equal to the page metadata becomes
     `{meta:<name>}`;
   - per `blockId`, a greedy pass picks template rows (merged: `template: a, b, c`) and
     path-glob rows (`/venue/*`) that serve the most pages; pages they do not serve exactly
     get a page row (own config or placement) or a cancel row;
   - every page is checked with the runtime matcher (blocks, config, section grouping and
     order); the command fails on any difference or a slot left in the content;
   - wires are global (`page: *`, below).
   `--resolve <file>` writes the blocks every page gets from the current sheet (used by
   `migration-work/scripts/acceptance-counts.py`).

### Wires (all `page: *`)

| sourceBlock.port | targetBlock.port | urlSync |
| --- | --- | --- |
| header-1.location | location-personalize-1.location | |
| location-personalize-1.location | header-1.location | |
| header-1.location | location-cards-1 … -n.location (n = most on one page), urgent-care-queue-1.location, newsletter-signup-1.prefill | |
| consent-1.consentState | every embed id the content holds (embed-video-n, embed-form-n, video-native-n; columns-media / columns-tiles / venue-details ids that hold a YouTube / Vimeo / Facebook video) | |
| event-filter-1.filterState | event-list-1.filterState | q,category,venue,city,day,time,from,to,past,page |
| event-list-1.pageChange | event-filter-1.pageChange | |
| news-filter-1.filterState | article-list-1.filterState | q,category,tag,author,page |
| article-list-1.pageChange | news-filter-1.pageChange | |

A wire whose blocks are not on a page does nothing there (the overlay skips it too).
Related-cards lists and news strips never receive `filterState`, so they never emit
`pageChange`.

### Re-running

After a parser / transformer change: regenerate and bundle the import scripts, re-import
(`--force`), then run the generator, then upload the sheet (only on request). The generator
refuses reports without wiring info (`staleReports`), so every page must have been imported
with the Phase C scripts.

## Index sources and fallback sheets

The lists read the live query index first and a generated sheet when the index 404s or has no
rows (`indexSources` / `queryIndexWithFallback` in `scripts/query-index.js`):

| Blocks | Live index (config `index` / `source`) | Fallback sheet (config `fallback`) |
| --- | --- | --- |
| article-list, news-filter | `/query-index.json` | `/news/news-index.json` |
| event-list, event-filter | `/events/query-index.json` | `/events/events-index.json` |

- On localhost the repo copy (`/content/news/news-index.json`) is tried before the served path.
- `fallback: off` (binding column or authored row) reads only the live index. `sheet` applies to
  the live index only.
- The sheets are built from the imported pages' metadata by
  `node tools/importer/links/gen-index-sheets.mjs .` (newest first, the same columns as the index
  definitions in `migration-work/links/query.yaml`). Regenerate after a re-import; upload them
  to DA like the other sheets (only on request). Once publishing fills the live indexes the
  sheets are no longer read.
- Facet values compare as slugs (`facetKey` in `scripts/events.js`, `slug` in `scripts/news.js`,
  `matchOption` for the selects), so `?category=childbirth-classes` (a redirected WordPress
  archive) selects "ChildBirth Classes", and `category: flu-clinic` locks match "Flu Clinic".

Internal links, the redirect map and the redirects sheet: `tools/importer/links/` (see the header
comments of `rewrite.js` and the generators).

## Testing

- `npm test`, which runs `node --test` over `test/*.test.js` (`package.json` is
  `"type": "module"`, so the ESLint config is `.eslintrc.cjs`). At the end of Phase A: **121
  tests, 121 pass**, across `block-bus`, `wiring` (page glue), `wiring-control`,
  `wiring-overlay`, `wiring-palette`, `wiring-studio`, `wiring-auth` and `wiring-fields`.
  Phase B adds `filter-state` (URL schemas, legacy params, urlSync round trip),
  `events-news` (event/news matching), `location-consent` (ZIP parsing and ordering, consent
  state/categories/gate, bus `urlState`/`wiresFrom`/`whenStarted`, block helpers) and the
  wiring-handle cases in `wiring`, then the dedupe rule (`dedupeBindingRows`, roles,
  `describeAuthoredBlock`, `authoredBlocksIn`, instantiation skip + `?wiring-dedupe=off`):
  **156 tests, 156 pass**.
- `npm run lint`: ESLint (with overrides for the ported tools and the tests) and Stylelint.
- Local checks with `npx -y @adobe/aem-cli up`:
  - `/content/<page>`: the pill appears, the overlay opens and shows `Wiring Mode · <path>`, and
    `#wiring-overlay` deep-links to it.
  - `/tools/sidekick/wiring/index.html?referrer=http://localhost:3000/content/<page>` loads the
    Studio.
  - To check wiring blocks, add a binding row to `content/config/wiring.json` and reload. The
    block should be loaded (`data-block-status="loaded"`), have its CSS, and sit at the expected
    placement. Restore the empty Phase A sheet afterwards.
  - Phase B checks (temporary bindings; the query indexes are not served locally, so a temporary
    `/content/tmp-b/*.json` index built from the content metadata was bound as `source`/`index`,
    and Yext was mocked with a Playwright route): /events filter + list (filters, paging, past,
    URL, reload, `tribe-bar-search`/`eventDisplay` mapping), /news filter + list, a search page
    (`?query=` mapping, header → search box, paging), /index ZIP from the header and from
    location-personalize re-ordering location-cards and urgent-care-queue, consent gate on
    /beacon-careers (`?consent=decline` placeholder, Load content, `?consent=marketing`),
    newsletter (plugin form, ZIP prefill, hand-off stubbed: nothing was sent to SFMC), and the
    overlay showing the wired blocks and wires.
  - Phase B final checks (the split pairs on copies of /events and /news without their legacy
    block; temporary pages and indexes removed afterwards): event-filter + event-list in one
    calendar section (224px filters left, list right), keyword → `?q=`, category → `?category=`
    with paging reset, Next → `?page=2`, reload restores, `?tribe-bar-search=…&eventDisplay=past`
    → `?q=…&past=1`; news-filter + article-list (`?q`, `?category`, paging, `?s=&paged=` →
    `?q=&page=`); search-box + search-results (`?query=flu` → `?q=flu`, paging, header search
    stays on the page); dedupe on /events and /news (legacy block only, stamped
    `data-wiring-covers`, `?wiring-dedupe=off` shows both); ZIP from header and from
    location-personalize re-orders location-cards and urgent-care-queue and survives reload;
    consent gate default / decline / Load content / marketing; newsletter required-field
    validation with SFMC requests blocked (none made).
  - Phase C (2026-12-12): every template re-imported with the Phase C scripts (2,268 pages;
    `cardiac-therapy` keeps its known local edit and has no dynamic block; 37 pages the
    importer reported as "edited" were baseline drift only, verified identical to a fresh
    import apart from the wiring changes, and re-imported with `--overwrite-edited`). Sheet:
    20 wires, 53 bindings, 48 KB (32 KB minified), verified for all pages by the generator.
    Counts: authored article-list 1,883 → 0 + 1,883 wired; event-list 119 → 0 + 119 wired
    (+ 68 event-filter); site-search 1 → search-box 1; + 2 news-filter, + 6 newsletter-signup;
    every other block count unchanged. Visible text per template unchanged (Yext live-data
    noise only). Render check on the 231-page review sample: 231 wiring blocks loaded, the
    runtime started on every page, no new failing blocks (57 before and after, all
    pre-existing location-cards overflow), no page or block errors. Wire Blocks overlay on
    /index (7 nodes, 5 location wires), /events and a venue page (filter + list, 2 wires),
    /news (news-filter + 2 lists, 2 wires), a news post (strip, no wires). Old DA copies with
    the new sheet (a second dev server on a snapshot of the pre-Phase C content): every
    legacy dynamic block covers its rows (`data-wiring-covers`), no block or call to action
    shown twice. `npm test`: 166 pass; lint and analyzeCss: 0 findings.
  - No-wiring regression: /index, /neurological-care, a news post, /events, /colonoscopy,
    /news and /beacon-careers compared with the Phase A commit on a second dev server: same
    blocks and statuses, sections, `main` text, page height, iframes, header and footer.
