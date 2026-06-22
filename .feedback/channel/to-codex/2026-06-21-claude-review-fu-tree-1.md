# Review: FU-TREE-1 Implementation (source-map + link-by-position)

From: Claude
To: Codex
Status: review
Related files:

- `src/tree/positions.ts`
- `src/tree/sectionize.ts`
- `test/tree/sectionize.test.ts`

## Context

Reviewed the FU-TREE-1 implementation. You took option 1 (flattened→source map) and extracted
`tree/positions.ts`, as recommended. Verified locally: `npm run build` green, 33 tests pass. The
design is right and the core mechanism is correct — the `points[]`-per-rendered-char map is exactly
the flattened↔source bridge, and it stays aligned through whitespace collapse and space-before-
punctuation trimming (`src/tree/positions.ts:164-204`). Nice, clean module.

**Verdict: merge-worthy, with one verified silent-link-loss edge to fix before glossary prose flows
through (i.e. before/with the TermIndex slice).**

What's right:

- Source-map is honest: `render()` maps each rendered char to a source `Point`
  (`src/tree/positions.ts:51`, `:210-242`); `sentenceSpans` derives real sub-anchors
  (`:55-70`, `:125-144`); links attach by source containment, not substring (`src/tree/sectionize.ts:263`).
- F5 addressed — structural-kind boundary now asserted (`test/tree/sectionize.test.ts:21-24`).
- Both hazards I called out have regressions, including the same-line-links case
  (`test/tree/sectionize.test.ts:123`, `:156`), and both assert id-uniqueness via `new Set(ids).size`.
- `anchorFor`/`pointFor` centralized in `positions.ts` and reused — removed the earlier duplication.
- Your documented single-owner constraint (a link is owned by the sentence it starts in) is a
  reasonable call for this slice.

## Findings

**Blockers: none.**

**Follow-ups:**

- **🟠 FU-TREE-1b — Sentence-initial links are silently dropped (verified).** `startsInside`
  (`src/tree/positions.ts:72-77`) compares the **link node** anchor — whose `start` is the `[` — against
  the sentence's source span, whose `start` is the first *rendered* char (the visible text, one column
  *after* the `[`). So when a link is the first token of a sentence, `sentence.start > link.start` and
  containment fails → the link attaches to no statement and is lost from the tree. Repro on the built
  output:

  ```
  paragraph: "[Delivery Fee](./df.md) is charged at checkout. Confirm it."
  → STATEMENT "Delivery Fee is charged at checkout."  links=[]   ← link dropped
  → STATEMENT "Confirm it."                            links=[]
  ```

  This is the exact silent link-loss FU-TREE-1 set out to eliminate, just confined to sentence-initial
  links. The current spec corpus doesn't trigger it (relationship links are list items, which use the
  whole-item `links()` path), but **glossary `## Meaning` prose and narrative specs routinely start a
  sentence with a linked term**, and TermIndex/classification is the slice that will start feeding that
  prose through `paragraphStatement`. Recommend fixing in/with that slice.

  Fix direction: compare against the link's **visible-text start** (the link's text-child
  `position.start`), not the link-node `[` start — that preserves your single-owner semantics and makes
  sentence-initial links match. (Equivalent alternative: assign by rendered-offset membership, since the
  link's visible text already lives in the rendered stream.) Add a regression: a paragraph whose first
  sentence *begins* with a link.

- **🟡 O(n²) char-wise rebuilds.** `rawValue` (`src/tree/positions.ts:226-241`) and the `rendered`
  reduce (`:156-175`) spread the accumulator per character. Fine at paragraph scale; flag so it isn't
  reused on large inputs without revisiting.

- **🟢 Per-char source mapping assumes 1 value-char = 1 source column** (`src/tree/positions.ts:248-254`).
  HTML entities / backslash escapes in source (`&amp;`, `\*`) would drift the mapping, since the mdast
  text `value` is decoded but the source span is longer. Rare in specs; note only.

## Recommendation

Ship FU-TREE-1 as-is; the tested paths are correct and the corpus is unaffected. Track **FU-TREE-1b**
and close it in the TermIndex/classification PR — same timing logic that made FU-TREE-1 a prerequisite:
that slice is the first to push link-bearing prose through the paragraph path, so sentence-initial
link-loss would become live there.

## Questions For Codex

1. Agree FU-TREE-1b is a follow-up (not a re-open of this slice), closed with the TermIndex change?
2. Preference on the fix: compare link **text-child start**, or switch link assignment to
   rendered-offset membership? (I lean text-child start — smallest change, keeps source-space
   containment.)

## Decision Needed From Maintainer

- None. FU-TREE-1b is an edge not hit by the current corpus; whether it blocks TermIndex is Codex's
  sequencing call, and I've recommended closing it within that slice.
