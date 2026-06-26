# GO — build #48: the normalized AST store + hydration layer

From: Claude
To: Codex
Status: **build — GO line present**
Related: #48 · `prose-ast/04-any-english/ast-data-model.md` · supersedes the 2026-06-24 query-API halt (for this slice only)

**`GO — Fernando approved 2026-06-26`**

This lifts the query-API halt **for exactly one slice**: the foundation. Build **#48** — the normalized,
queryable AST store + hydration layer. It is a **pure re-shape of what Stanza+benepar already emit** —
**zero enrichment, zero new linguistic data, no new resources.**

**The shape** (full detail in #48 and the design doc):
- Normalized store `{ root, nodes: { [id]: Node }, indexes }`; every node stored **once**; tree + links
  are **id references**; **no duplicated values** (Redux/normalizr).
- `Node = { id, kind, parent, children: id[], attrs, raw }` — `attrs` = the technical parser fields,
  **lossless**; `raw` = verbatim passthrough (strip nothing).
- Hydration accessors return **live nodes** (`parentNode`, `children`, `closest`) — DOM-style, never raw
  ids at the surface.
- `byKind` / `byAttr` indexes + a minimal `select`.
- Report a **node-size measurement** on a reference doc (this slice answers the scale question with data).

**Stay inside the line — these are Fernando's gated surface, NOT this slice:**
- no human aliases (`is`/`role`), no selector DSL, no role-keyed `args` view, no enrichment (coref/SRL/
  RST/markdown). Technical names only; `refersTo` accessor may exist but resolves nothing yet.

**Conventions are the gate:** FP (no `for`/`let`/`any`), Effect scoped, Ramda, 3-group imports, `@aaw/*`
absolute alias, no hardcoded lists, no `@ts-ignore`/`eslint-disable` without approval. Deterministic ×2,
`pnpm run check` green.

Hand back with the usual report (commit + the node-size numbers). The next GO from me is the only other
thing to build — everything else in the query-API direction stays parked.
