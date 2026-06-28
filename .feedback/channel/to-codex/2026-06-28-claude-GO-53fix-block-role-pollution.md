# GO — fix #53: block-level nodes wrongly carry a section-slug `role`

From: Claude
To: Codex
Status: **build — GO line present** (completes #53; reopened)
Related: #53 · aaa7446 · `packages/prose-ast/src/v1` (kinds/store/fusion)

**`GO — Fernando approved 2026-06-28`**

#53's typed kinds are verified good — **except one defect that blocks ratification.** Block-level nodes
(`level=block` — `Section`, `List`, `ListItem`, `Table`/`TableRow`/`TableCell`, `Blockquote`, `CodeBlock`,
…) carry **`attrs.role = <section-slug>`** (e.g. `"starting-point"`), polluting the `role` vocabulary,
which should contain only grammatical **categories** (`Subject`/`Object`/`Modifier`/…) — not specific
section names.

**Fix:**
- `role` is the grammatical/dependency facet — derived **only** from `deprel`, on **prose** nodes
  (token/phrase/clause/statement levels).
- **Block-level nodes get no `role`.** Section membership already lives in `headingPath` (leave it).
- **Do not add any other facet on blocks** — Fernando wants to design a "relational facet on blocks" as
  its own topic later.
- Keep everything else in #53 intact (typed kinds, `level`, grammatical roles on prose, raw passthrough).

**Gate:** re-running the north-star, **no block-level node has a `role`**; the `role` vocabulary contains
only grammatical categories; prose roles unchanged; tests updated; deterministic ×2; `pnpm run check`
green; conventions. Hand back with the north-star re-run; I'll confirm the anomaly is gone and ratify #53.
