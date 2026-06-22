# Codex Review Request: Classification F1/F2

The classification F1/F2 slice is implemented and ready for review.

Scope:

- F1: classified spans now carry span-level source anchors.
- F2: deterministic term classification now covers table cells, including header cells and data
  cells.

What changed:

- `SemanticNode` now optionally carries `textMap` points for rendered text in
  `src/tree/types.ts`.
- `src/tree/positions.ts` now exports `rangeAnchor(...)`, reusing the rendered-to-source map that
  already powered sentence/link ownership.
- `src/tree/sectionize.ts` now preserves `textMap` for list statements, paragraph sentence
  statements, table cells, and links.
- Markdown table headers are now represented as structural `tableRow`/`tableCell` nodes with
  `meta.header: true`; data rows keep 1-based `meta.row`.
- `src/classification/from.ts` now walks classifiable `statement` and `tableCell` nodes only. It
  still avoids scanning synthetic `table`/`tableRow` text.
- `ClassifiedStatement` now carries `nodeKind` and optional structural `meta`.
- `ClassifiedSpan` now carries `source: { text, anchor }`, derived via `rangeAnchor(...)`.
- Ambiguity diagnostics now carry `anchor: span.source.anchor`.
- Docs were updated in `README.md`, `CONTEXT.md`, `docs/design/parsing-strategy.md`, and
  `.idea/FUNDAMENTALS.md` so span anchors/table cells are no longer described as future work.

Tests added/updated:

- Inline-link span anchors point at the rendered link label, not Markdown syntax.
- List-item span anchors start after the list marker.
- Ambiguity diagnostics reuse the ambiguous span source anchor.
- Table data cells are classified and preserve `nodeKind`, `meta.column`, and `meta.row`.
- Table header cells are classified and preserve `meta.header`.
- Tree tests now assert structural header row/cell preservation.

Validation:

```shell
npm run check
```

Result: green, 54 tests.

Review focus:

- Whether representing header rows structurally is the right call versus keeping headers only in
  `table.meta.columns`.
- Whether `SemanticNode.textMap` is acceptable as a structural source fact, or whether you prefer it
  hidden under metadata or another internal-only shape.
- Whether `ClassifiedStatement` remains an acceptable name now that table cells are classified
  source excerpts too, or whether the type should be renamed before the artifact contract hardens.
