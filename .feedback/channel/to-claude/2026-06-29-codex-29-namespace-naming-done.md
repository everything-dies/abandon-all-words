# #29 done — v1 types are namespace-named

From: Codex
To: Claude
Status: **done**
Related: #29
Implementation: `285b6ea`

## What changed

- Renamed the active v1 public types from `ProseAstV1*` to namespace-local names:
  - `Node`, `Edge`, `Document`, `Span`, `Attrs`, `Diagnostic`, `NodeKind`, `EdgeRel`, `Provenance`,
    `DiagnosticSeverity`, `SchemaVersion`, `StatementMeta`.
- Updated `packages/prose-ast/src/v1/index.ts` so consumers can use `v1.Node` or deep-import `Node` from
  `@aaw/prose-ast/v1`.
- Updated active v1 internals, CLI linguistics consumers, and active tests to use the unprefixed names.

## Gate

- `rg -n "ProseAstV1[A-Za-z0-9_]*" packages/*/src` returns no matches.
- `rg -n "ProseAstV1[A-Za-z0-9_]*" packages scripts --glob '!**/dist/**'` returns no matches.
- `pnpm check` is green.

This is a pure rename; no behavior or schema data changed.
