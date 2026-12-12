# Wire Blocks — Beacon operating notes

Runtime, overlay and Studio adapted from
[badvision/smb-eds-template](https://github.com/badvision/smb-eds-template) (its `AGENTS.md` §2–§6).
This page covers what is different on Beacon and how to operate it. It describes the code as of
Phase A: the runtime and tooling are in place, but no existing block uses the bus yet (that is
Phase B) and the wiring sheet is empty (Phase C fills it).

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
| `content/config/wiring.json` | Local copy of the DA sheet `config/wiring`. `content/` is the content store, not git. |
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
  - It calls `registerWiringBlock(block, name, wiringPorts)` from `/scripts/wiring.js` in its
    `decorate`. This stamps `data-wiring-block-id` and calls `bus.register`.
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
- `hydrateFromUrl` is unchanged from the template: it rebuilds `filterState` (`q` plus
  `facetColumns`) for blocks that output `filterState` and do not consume it. It also runs for
  blocks that register after `start`.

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

## Writing a wired block (Phase B)

```js
import { readBlockConfig } from '../../scripts/aem.js';
import { registerWiringBlock } from '../../scripts/wiring.js';

export const wiringPorts = { inputs: ['location'], outputs: ['filterState'] };

export default function decorate(block) {
  const id = registerWiringBlock(block, 'event-filter', wiringPorts);
  const config = readBlockConfig(block); // binding config rows, or authored rows
  const bus = window.hlx.blockBus;
  bus.onBinding(id, (row) => { /* optional: react to Studio edits */ });
  bus.on(id, 'location', ({ zip }) => { /* … */ });
  // bus.emit(id, 'filterState', { q, facets, sort });
}
```

Guidelines:

- Keep the pure logic in exported functions and unit-test it under `test/`.
- Never import other blocks; shared code goes in `/scripts/`.
- Export `wiringPorts` even for blocks that call `registerWiringBlock`, because the palette reads
  them.

## Testing

- `npm test`, which runs `node --test` over `test/*.test.js` (`package.json` is
  `"type": "module"`, so the ESLint config is `.eslintrc.cjs`). At the end of Phase A: **121
  tests, 121 pass**, across `block-bus`, `wiring` (page glue), `wiring-control`,
  `wiring-overlay`, `wiring-palette`, `wiring-studio`, `wiring-auth` and `wiring-fields`.
- `npm run lint`: ESLint (with overrides for the ported tools and the tests) and Stylelint.
- Local checks with `npx -y @adobe/aem-cli up`:
  - `/content/<page>`: the pill appears, the overlay opens and shows `Wiring Mode · <path>`, and
    `#wiring-overlay` deep-links to it.
  - `/tools/sidekick/wiring/index.html?referrer=http://localhost:3000/content/<page>` loads the
    Studio.
  - To check wiring blocks, add a binding row to `content/config/wiring.json` and reload. The
    block should be loaded (`data-block-status="loaded"`), have its CSS, and sit at the expected
    placement.
