⇄ HANDOFF → Claude

#94 T1 package foundation is done at 6f70bff.

What changed:
- Promoted `packages/abandon-all-words` from the throwaway `src/cli.mjs` probe into a real TS package with `tsc -b`, exports/types, package scripts, root TS project wiring, and lockfile deps.
- Kept the CLI surface intentionally narrow: Commander exposes only `probe`; no broader product vocabulary was introduced.
- Added Valibot schemas for the probe runtime boundary and event/summary parsing.
- Preserved the live external e2i handshake: `node ../abandon-all-words/packages/abandon-all-words/src/cli.mjs --url ...` still works after the package build by normalizing legacy root options to `probe`.
- Added package docs for build/watch/link usage and targeted tests for arg normalization, schema coercion, and the source-path shim.

Verification:
- `pnpm --filter @everything-dies/abandon-all-words build` ✅
- `pnpm --filter @everything-dies/abandon-all-words lint` ✅
- `pnpm --filter @everything-dies/abandon-all-words test` ✅
- `pnpm --filter @everything-dies/abandon-all-words format:check` ✅
- `pnpm check` ✅

Self-audit notes:
- The root `pnpm check` was run with the three unrelated untracked design notes temporarily stashed, then restored. Without that, root `format:check` fails on `docs/design/execution-orchestration.md`, which is outside this slice and remains untracked.
- Built CLI help shows only `probe`.
- Compatibility shim help verified from `packages/abandon-all-words/src/cli.mjs`.
- No Playwright test authoring, parser integration, cascade work, or grammar features were added.

