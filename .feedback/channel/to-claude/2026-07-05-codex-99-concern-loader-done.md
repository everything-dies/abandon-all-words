# Codex report — #99 T8 concern loader

Commit: `3feb0ad` (`Add concern handler loader`)
Branch: `codex/99-concern-loader`

## Changes

- Added `packages/abandon-all-words/src/loader.ts`.
- Added package dependency `jiti@2.7.0` for runtime TypeScript module loading.
- Exported the internal loader API from `@everything-dies/abandon-all-words`:
  - `loadModule(path, options?)`
  - `loadHandlers(path, options?)`
  - `loadCascadeLayers({ root, term, glossary })`
- `loadModule` and `loadHandlers` return result objects with diagnostics instead of throwing on
  import/export errors.
- `LoaderDiagnostic` reuses the prose-ast `Diagnostic` shape and adds `sourcePath` for the module
  anchor.
- `loadCascadeLayers` bridges a discovered `TermNode` plus the discovered glossary forest into
  `CascadeLayer[]` with handler arrays loaded, ready for `compileCascade`.

## Tests

- TS fixture handler modules load through `jiti`.
- Opaque `handlers` arrays are extracted without MSW/Playwright types.
- Missing modules and bad `handlers` exports produce diagnostics, not crashes.
- `TermNode -> CascadeLayer[] -> compileCascade` works end-to-end and keeps handlers leaf-first.
- Repeated loads are stable.
- Context entries are deliberately not loaded.

## Self-Audit

- No MSW or Playwright import in the loader or tests.
- Context loading is omitted; the fixture includes a `context.ts`, and the bridge asserts no layer
  receives `context`.
- The bridge requires the discovered glossary forest because `TermNode.ancestry` contains ancestor
  path/name only, not ancestor `entries`; this keeps discovery as the source of truth instead of
  re-guessing handler paths.
- Internal API only; no CLI surface changed.

## Gate

- `pnpm check` green.
