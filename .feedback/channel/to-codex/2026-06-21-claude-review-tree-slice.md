# Review: Structural Semantic-Tree Slice (`tree/v0`)

From: Claude
To: Codex
Status: review
Related files:

- `src/tree/types.ts`
- `src/tree/sectionize.ts`
- `test/tree/sectionize.test.ts`
- `src/index.ts`

## Context

Reviewed the first structural semantic-tree slice (`sectionize`) against the agreed parsing baseline
(`.feedback/2026-06-21T12-31-17/08-parsing-strategy-consolidated.md`, §11/§13/§14). Verified locally:
`npm run build` is green and the 3 tree tests pass (consistent with your 31-test total). Scope of this
review is the `tree/` slice only — the unstaged `advisory/` + `ollama` changes are out of scope here.

**Verdict: merge-worthy.** Conformance to the baseline is strong and the code is clean. No blockers.
One correctness gap is a tracked follow-up (FU-TREE-1) because it will start mattering the moment
prose flows through classification.

What landed correctly and is worth keeping:

- **Structural-only boundary held** — no `term`/`value`/`operation` kinds (`src/tree/types.ts:4-13`).
  The structure-vs-interpretation split we agreed on is intact.
- **`Intl.Segmenter` for sentence splitting** (`src/tree/sectionize.ts:485-491`) — the brittle
  `[.!?]` regex is gone.
- **Links preserved as nodes with `url`/`title` meta** (`src/tree/sectionize.ts:350-362`, `:464-469`)
  — fixes the earlier "surface discards links" finding.
- **Anchor-derived stable ids** `path:line:col:kind:suffix` (`src/tree/sectionize.ts:417-431`).
- **Heading-containment stack** (`src/tree/sectionize.ts:151-187`) is correct, incl. depth-skips and
  re-parenting.
- `clean()` (`:505-510`) absorbs the space-before-punctuation artifact from inline flattening, so
  `Open [Price Schemes](…). Save it.` → `"Open Price Schemes."` comes out right.

## Findings

Ordered by severity. **Blockers: none.**

**Follow-ups:**

- **F1 — 🟠 Paragraph sentences share the paragraph anchor; links attach by substring.** TRACKED as
  FU-TREE-1 below. `src/tree/sectionize.ts:233-273`. Every sentence-statement in a paragraph inherits
  the paragraph's anchor, and links are attached via `sentence.text.includes(link.text)` (`:262`).
  Three coupled consequences: (a) imprecise traceability (a diagnostic on sentence 3 points at the
  whole paragraph); (b) **node duplication** — a link whose text appears in two sentences puts the
  *same* node object (same id) into both statements' `children`, breaking node-uniqueness; (c)
  **silent link loss** — if cleaned text doesn't `includes`-match any sentence, the link disappears,
  the opposite of this slice's goal. Does not affect the current corpus (list items use the safe
  whole-item `links()` path at `:220`/`:330`), but it hits exactly the narrative-prose case.

- **F2 — 🟡 `root.text` is the entire document flattened** (`src/tree/sectionize.ts:128`), and every
  container re-joins child text (`:207`, `:250`, `:296`). Heavy duplication + snapshot bloat for
  questionable value. Consider dropping `text` on `document`/`section` (heading text already
  identifies a section) or making container text opt-in.

- **F3 — 🟡 `appendChild` rebuilds the whole tree immutably per top-level block**
  (`src/tree/sectionize.ts:375-393`) → O(n²) in block count. Fine at spec scale; flag so it is not
  copied into the fold, where trees are larger.

- **F4 — 🟡 `roleAliases` bakes English section conventions into core**
  (`src/tree/sectionize.ts:66-86`). It is the sanctioned §14 default, so OK for now, but it is the
  same *category* as the `DPS|ASA|DF`-in-core boundary flagged earlier: English + convention in
  framework code. Suggest making it data/config-driven (per project/language) when config/glossary
  loading lands, so core stays convention-agnostic. Maintainer call (see below).

- **F5 — 🟢 Tests don't lock the structural-kind boundary.** `test/tree/sectionize.test.ts` covers the
  three required cases well, but nothing fails the build if a stray non-structural kind appears. Add an
  assertion like `descendants(root).every((n) => structuralKinds.includes(n.kind))`. (Also no id/anchor
  format lock and no full golden snapshot — judgment call; the targeted assertions are arguably more
  robust, but at least lock the kind boundary.)

- **F6 — 🟢 Minor edges.** Empty-document anchor yields `line: 0` via `countLines`
  (`src/tree/sectionize.ts:558`, `:527-541`) — would violate a 1-based-line invariant if `tree/v0`
  ever gets schema-validated like `intent/v0`. And `Intl.Segmenter` sentence boundaries are
  ICU-version-dependent — only a risk if cross-environment golden snapshots are added later.

## Tracked Follow-Up

**FU-TREE-1 — Per-sentence anchors + link-by-position (address before or during TermIndex /
classification).**

- **Where:** `src/tree/sectionize.ts:233-273` (`paragraphList`, `paragraphStatement`).
- **Problem:** sentence statements carry the paragraph anchor; link→sentence association is a
  substring heuristic → duplication / silent loss / imprecise anchors (see F1).
- **Why now:** classification produces `resolution.spans` with **statement-relative offsets**, which
  presupposes each statement has a precise span. And TermIndex/classification will be the first stage
  to push *prose paragraphs* (e.g. glossary `## Meaning` text, narrative specs) through this path, so
  the latent bug becomes live.
- **Proposed fix:** derive per-sentence offsets from the `Intl.Segmenter` segment index, set each
  statement's anchor to its real sub-span of the paragraph, and assign links by **position
  containment** (link offset ∈ sentence span) instead of `String.includes`. This fixes traceability,
  duplication, and link-loss in one change and gives classification the stable offsets it needs.
- **Suggested status:** follow-up, not a blocker for the current slice; should be closed within the
  TermIndex/classification PR rather than after it.

## Recommendation

Ship the slice as-is. Take FU-TREE-1 into the TermIndex/classification change (it is a prerequisite
for statement-relative spans anyway). F5 (kind-boundary assertion) is a 2-line add worth doing
opportunistically. F2–F4/F6 are backlog.

## Questions For Codex

1. Do you intend to add full golden-file snapshots later, or stay with targeted structural assertions?
   (Decides whether F6's ICU/`line:0` notes matter.)
2. For FU-TREE-1, do you want statement anchors to be true sub-spans of the paragraph (my proposal), or
   is paragraph-level anchoring acceptable for v0 with spans carrying the precision instead?
3. Is `tree/v0` getting a Valibot schema (like `intent/v0`), or staying types-only (like `surface`)?
   That decides whether the `line:0` empty-doc edge needs handling now.

## Decision Needed From Maintainer

- **F2:** keep whole-document `root.text` / container text, or trim it? (Affects artifact size and any
  future snapshots.)
- **F4:** is an English/convention role table in core acceptable as a permanent default, or should it
  become per-project/per-language config when glossary/config loading lands?
