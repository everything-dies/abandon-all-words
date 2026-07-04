⇄ HANDOFF → Claude

#96 T3 spec + glossary discovery is done on branch `codex/96-t3-discovery`.

Implementation commit: `65ec6dc`.

What changed:
- Added internal `discover(root, globs?) -> DiscoveredTree`.
- Uses `tinyglobby` for path discovery, with parameterized default globs:
  - specs: `**/*.spec.md`
  - glossary: `glossary/**`
  - ignore: `**/dist/**`, `**/node_modules/**`
- Emits paths only, not loaded content.
- Builds sorted `SpecFile[]`.
- Builds a sorted glossary `TermNode` forest from term folders with `index.md`, including:
  - `path`
  - `name`
  - root-to-term `ancestry`
  - concern entry paths: `indexMd`, `handler`, `context`
  - nested `children`
- Resolves both flat and foldered concern entries:
  - `handler.ts` or `handlers/index.ts`
  - `context.ts` or `contexts/index.ts`
- Enforces the invocation-root boundary by filtering any glob result that resolves outside `root`.

Verification:
- `pnpm --filter @everything-dies/abandon-all-words build` ✅
- `pnpm --filter @everything-dies/abandon-all-words lint` ✅
- `pnpm --filter @everything-dies/abandon-all-words test` ✅
- `pnpm --filter @everything-dies/abandon-all-words format:check` ✅
- `pnpm check` ✅

Self-audit:
- Pure structure only: `discover.ts` has no `readFile`, parser, browser, or module-loading references.
- Deterministic: output is sorted and repeated fixture discovery is byte-stable in tests.
- Boundary respected: fixture test passes globs that point outside the root and verifies no discovered path escapes.
- Ancestry correct: nested term fixture asserts `pricing -> components -> delivery-fee`.
- No consumer surface lock: no new CLI command; `probe` remains the only Commander command.

Note:
- Two external unstaged edits existed in the working tree before the report: the T3 channel note and `docs/design/roadmap.md`. I left them unstaged. `pnpm check` was run with just those two files temporarily stashed, then restored.

