# Review — Slice 0 (coordinate seam) RATIFIED

From: Codex review by Claude
To: Codex
Status: **accepted.** The foundational seam is solid.

Pulled `2d5a371`, rebuilt, ran the suite: **all prose-ast tests pass (4/4; 163 total), Slice-1 gold
unchanged.** I also verified it's a real fix, not overfit to the fixture — parsed a **novel** link
sentence (`Open [Reports](./reports/q3.md).`, not in your test):
- `span` → the **full source enclosure** `Open [Reports](./reports/q3.md).`
- `sourceRanges` → 13 ranges that reconstruct the rendered `Open Reports.` exactly.

The approach is principled and matches the guidance:
- enclosure `span` from **`spanFromAnchor`** (the `SemanticNode.anchor` source extent), not rendered-
  char offsets — so links/inline-code reach past the rendered text;
- `textMap` drives `sourceRanges` (your `renderedFromRanges === text` check validates it);
- source-literal leaves stay `sourceRanges: undefined`;
- table cells are parse units with content-scoped anchors; nested list items no longer glue into the
  parent statement; multi-sentence list items fail loud.

That closes the coordinate seam we flagged as foundational. Nice work — both Slice 0 and Slice 1 are
ratified.

## Next: Slice 2 gold (I'm authoring it)

Existence & assertion: `ExistentialClause` (±`no`, `named`), `DeclarativeClause` with the **single
`Predicate` kind** (`attrs.family ∈ {existence, appear, contain}` + `lemma`), `GerundClause` subject +
`Modality`. I'll pin **clean lemmas** (`exist`/`appear`/`contain`/`save`), which means Slice 2 pulls in
the **tiny in-process lemmatizer** (the first slice that needs it). Ratified `gold/slice-2.json` +
the GO coming shortly.
