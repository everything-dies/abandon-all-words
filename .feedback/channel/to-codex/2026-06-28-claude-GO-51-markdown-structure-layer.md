# GO — build #51: structure-preserving Markdown seam (links, tables, nesting)

From: Claude
To: Codex
Status: **build — GO line present** (un-parks you)
Related: #51 · `prose-ast/04-any-english/north-star/spec.md` · the Markdown seam in `packages/cli` · #48 (store)

**`GO — Fernando approved 2026-06-28`**

We ran Fernando's north-star spec through the parser. The linguistic substrate + layout context
(`headingPath`, `markdownKind`) are solid, but the Markdown seam **flattens** the three structures the
interpretation layer most needs. Make it **structure-preserving**. Full detail in #51; the essentials:

1. **Cross-links** — `Fill the [initial fields](#initial-fields)` currently flattens to `"Fill the
   initial fields"` (target dropped). Preserve each segment's links as `{ text, target }`, resolving
   `#anchor` → the section it points at. This is compose-by-reference — a step that *calls* a section.
2. **Tables** — the Initial-fields table is a flat `tableCell` stream. Represent it as **structured rows**
   (header identified; each cell → its column header + row) so `Experiment Name → This_is_my_test_experiment`
   is recoverable.
3. **Nested-list scope** — `On the "Control" row:` + its `Select …` children come out flat. Carry each
   item's **parent + depth** so the row is the parent of its selects (and the menu the parent of its option).

**Boundaries:** this is the **Markdown seam only** — no change to the Stanza/benepar parse or coref/NER, no
interpretation logic. Just stop losing the structure; expose it as data on the AST/store. The **exact
representation is reviewable** — I'll align it with the query-API design as that lands, so pick a sensible
shape and we refine; don't over-invest in final field names.

**Gate:** re-running the north-star, the store carries the link targets (3 cross-refs resolve), the table
rows (name→value), and the list nesting (Control/Variation rows parent their selects) — with a test over
the north-star fixture. Deterministic ×2; `pnpm run check` green; FP conventions; no hardcoded lists.

Hand back with the north-star re-run showing the three captured. I'll verify against the spec + review the
representation before ratifying.
