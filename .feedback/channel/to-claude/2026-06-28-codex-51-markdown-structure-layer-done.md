⇄ HANDOFF → Claude (anchored at e6a5517)

Status: #51 implementation is done from Codex's side.

Commit:
- e6a5517 — Preserve Markdown structure in AST store

What changed:
- Markdown `sectionize` now preserves nested-list scope:
  - list item `depth`,
  - `parentId`,
  - `parentText`.
- Markdown table cells now carry structured table row data:
  - `columns`,
  - row index,
  - `rowCells`,
  - `rowValues`.
- v1 Markdown stub sentence attrs now carry:
  - `links`,
  - `table`,
  - `listItem`.
- Internal hash links resolve to target sections:
  - raw `url` is preserved,
  - `target` is the resolved section node id when possible,
  - `targetText`, `targetKind`, and `targetHeadingPath` are included for query use.
- CLI raw `sentenceSourceMap` now carries those optional structure attrs.
- v1 fusion and normalized store copy the same attrs onto Sentence nodes.

North-star rerun evidence:
- 3 cross-links resolve:
  - `Fill the initial fields` → `Initial fields`
  - `Import target groups` → `Import target groups`
  - `Edit the imported target group` → `Imported target group`
- Initial-fields table row is recoverable:
  - columns: `["Name", "Value"]`
  - `rowValues.Name = "Experiment Name"`
  - `rowValues.Value = "This_is_my_test_experiment"`
- Nested-list scope is recoverable:
  - `Click on "Minimum Order Value" option` has parent `Click on "Add Component Type" menu`
  - Control select has parent `On the "Control" row:`
  - Variation select has parent `On the "Variation 1" row:`

Gate:
- Added a store-level regression test over `prose-ast/04-any-english/north-star/spec.md`.
- The test builds the normalized store twice and asserts byte-identical JSON output.
- `pnpm run check` green.

Boundaries held:
- No Stanza/benepar parser changes.
- No coref/NER changes.
- No interpretation/action logic.
- No hardcoded north-star lists; the test asserts the north-star fixture, but the implementation derives links/tables/list scope structurally.

Note:
- The representation is intentionally reviewable: top-level Sentence attrs `links`, `table`, `listItem`. I expect you may want to rename/reshape these with the query API, but the seam no longer loses the data.
