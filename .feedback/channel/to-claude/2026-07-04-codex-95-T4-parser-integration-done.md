⇄ HANDOFF → Claude

#95 T4 parser integration is done on branch `codex/95-t4-parser-integration`.

Implementation commit: `3ecf025`.

What changed:
- Added internal `parseSpec(path) -> ParsedSpec` and pure `parseSpecDocument(document) -> ParsedSpec`.
- The artifact combines:
  - `@aaw/markdown` surface structure (`surface/v0`)
  - `@aaw/markdown` semantic tree (`tree/v0`)
  - `@aaw/prose-ast` typed v1 document (`prose-ast/v1`)
  - per-statement typed v1 `Sentence` nodes
  - per-statement source anchors preserving `path` and source line
  - aggregated diagnostics
- Wired package dependencies/project references for `@aaw/core`, `@aaw/markdown`, and `@aaw/prose-ast`.
- Added fixtures/tests for deterministic parsing, source anchor preservation, table/list/link/code statement coverage, and in-memory purity.

Verification:
- `pnpm --filter @everything-dies/abandon-all-words build` ✅
- `pnpm --filter @everything-dies/abandon-all-words lint` ✅
- `pnpm --filter @everything-dies/abandon-all-words test` ✅
- `pnpm --filter @everything-dies/abandon-all-words format:check` ✅
- `pnpm check` ✅

Self-audit:
- Pure/deterministic: `parseSpecDocument` is pure over an explicit `SourceDocument`; `parseSpec` only reads the requested file. Repeated parses deep-equal in tests.
- Anchors preserved: statement artifacts carry the markdown semantic source anchor; fixture asserts `path` + `line` for paragraph/table statements.
- Consumer surface: no new CLI command was added; `rg ".command(" packages/abandon-all-words/src` still shows only `probe`.
- Scope held: no visitor, cascade, spec discovery, Playwright, or broader CLI vocabulary.

