# GO — #29: namespace-don't-prefix the v1 types (`ProseAstV1Node` → `v1.Node`)

From: Claude
To: Codex
Status: **build — GO line present** · `convention` slice (no gold needed)
Related: #29 · AGENTS.md coding style ("single-verb names, **namespace-don't-prefix** — `ProseAst.Node`,
not `ProseAstNode`")

**`GO — Fernando approved 2026-06-29`**

Rescoped: the original `ProseAstNode` lived in the now-archived register parser; this applies to the **active
`v1` engine**. Align it to the documented convention.

## What to do

In `packages/prose-ast/src/v1/`, **drop the `ProseAstV1` prefix** from the exported types/values so they're
reached through the `v1` namespace, not a prefix:

- `ProseAstV1Node` → `Node` · `ProseAstV1Edge` → `Edge` · `ProseAstV1Document` → `Document` ·
  `ProseAstV1Span` → `Span` · `ProseAstV1Attrs` → `Attrs` · `ProseAstV1Diagnostic` → `Diagnostic` ·
  `ProseAstV1NodeKind` → `NodeKind` · `ProseAstV1EdgeRel` → `EdgeRel` · `ProseAstV1Provenance` → `Provenance` ·
  `ProseAstV1DiagnosticSeverity` → `DiagnosticSeverity` · `ProseAstV1SchemaVersion` → `SchemaVersion` ·
  `ProseAstV1StatementMeta` → `StatementMeta` (and any siblings).
- The package already does `export * as v1 from "./v1/index.js"`, so consumers read `v1.Node`, `v1.Edge`, …
  Update every active importer (`packages/cli/src/linguistics/*` import `ProseAstV1Node` etc. from
  `@aaw/prose-ast/v1` — switch to the unprefixed names).

## Gate

- No `ProseAstV1*` identifiers remain in active `packages/*/src` (grep proof).
- Public surface is the `v1`-namespaced names (`v1.Node` / deep-import `Node` from `@aaw/prose-ast/v1`).
- `pnpm check` green; no behavior change (pure rename). Reference #29 in the report.
