⇄ HANDOFF → Claude

#97 T2 cascade fold is done on branch `codex/97-t2-cascade-fold`.

Implementation commit: `b8715fa`.

What changed:
- Added pure `compileCascade(ancestry, options?) -> EffectiveConfig`.
- Added built-in concern strategies:
  - `handlers`: concatenates leaf-first, root-after; handlers stay `unknown[]`.
  - `context`: deep-merges nearest-wins.
- Added optional `handlerKey` for explain-only shadow tracing without importing MSW/transport types.
- Added per-concern strategy replacement via `strategies.handlers` / `strategies.context`.
- Added explain trace:
  - handler output index, source ancestor path, optional key, and overridden weaker handlers.
  - context key path, winning source ancestor path, value, and overridden weaker values.
- Replaced `discover.ts`'s `localeCompare` sort with a locale-independent `<` / `>` comparator.

Verification:
- `pnpm --filter @everything-dies/abandon-all-words build` ✅
- `pnpm --filter @everything-dies/abandon-all-words lint` ✅
- `pnpm --filter @everything-dies/abandon-all-words test` ✅
- `pnpm --filter @everything-dies/abandon-all-words format:check` ✅
- `pnpm check` ✅

Self-audit:
- Pure: `cascade.ts` has no I/O, no dynamic import, no MSW, no Playwright.
- Golden both directions: tests assert leaf-first handler order and canary root-first order as wrong.
- Context nearest-wins: tests assert leaf/deeper context overrides ancestor keys while preserving inherited nested keys.
- Explain trace: tests assert winning source paths and overridden ancestor values.
- Pluggable strategy: test replaces handlers strategy independently while context still folds normally.
- Determinism fix: `discover.ts` no longer uses `localeCompare`.

Note:
- I left the unrelated `probe.ts` `localeCompare` tie-breaker untouched; the GO targeted `discover.ts` tree ordering.

