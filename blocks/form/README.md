# form

Forms plugin block (**vendored**): `blocks/form` from
[adobe-rnd/aem-boilerplate-forms](https://github.com/adobe-rnd/aem-boilerplate-forms)
(`main`, commit 172a99f, 2026-12-08), copied unmodified by the `forms-excat` form block handler.
Renders AEM Forms definitions (doc-based `:type: sheet` JSON or Adaptive Form JSON). Forms never
get variants: the block name is always `form`.

- Excluded from ESLint/Stylelint (`.eslintignore`, `.stylelintignore`) like other vendored code;
  `form.css` passes `analyzeCss` with 0 findings.
- Used by `newsletter-signup`, which loads it through aem.js `loadBlock` (no cross-block import)
  and adds the Wire Blocks ports (`prefill` / `submitted`). A standalone `form` block posts to
  the AEM Forms submission service configured in its definition.
- Update by re-running the handler's sparse checkout; keep local changes out of this folder.
