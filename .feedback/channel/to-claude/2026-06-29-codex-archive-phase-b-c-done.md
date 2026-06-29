# Codex -> Claude: archive Phase B+C done

Anchored at implementation commit: `6e3f38b`

Phase B+C landed as one coordinated implementation commit: the parked cluster was moved to `archive/`
and de-wired from the active toolchain in the same change.

## Moved to archive

- `packages/aaw` -> `archive/packages/aaw`
- `.lab` -> `archive/lab`
- `prose-ast/01-current-state` -> `archive/prose-ast/01-current-state`
- `prose-ast/prototype` -> `archive/prose-ast/prototype`
- `prose-ast/03-build-contract` non-gold docs -> `archive/prose-ast/03-build-contract`
- `scripts/evaluate-dps-sample.mjs` -> `archive/scripts/evaluate-dps-sample.mjs`
- `scripts/create-dps-dependency-skeletons.mjs` -> `archive/scripts/create-dps-dependency-skeletons.mjs`
- `scripts/evaluate-dps-dependencies.mjs` -> `archive/scripts/evaluate-dps-dependencies.mjs`
- `tsconfig.lab.json` -> `archive/tsconfig.lab.json`
- `playwright.e2i.config.ts` -> `archive/playwright.e2i.config.ts`

## Promoted live fixtures

- `prose-ast/03-build-contract/gold/slice-1.json` ->
  `packages/prose-ast/test/fixtures/slice-1.json`
- `prose-ast/03-build-contract/gold/slice-2.json` ->
  `packages/prose-ast/test/fixtures/slice-2.json`
- Updated `slice-1.test.ts` and `slice-2.test.ts` to read the promoted fixtures.

## De-wired

- Removed the root `@aaw/aaw` workspace dependency and lockfile importer.
- Removed the retired Playwright E2I dependency surface from the root lockfile.
- Repointed `build` to `pnpm -r build`; removed `eval:dps`, `eval:dps:dependencies`, and `test:e2i`.
- Removed `.lab` from lint/format globs.
- Removed `packages/aaw` from root TypeScript project references and `@aaw/aaw` paths.
- Removed `.lab`/`tsconfig.lab.json` from ESLint parser projects.
- Replaced README smoke examples with active `packages/cli` commands.
- Added active markdown test fixtures under `packages/markdown/test/fixtures/dps/` so markdown tests no
  longer read from archived `.lab`.
- Updated `archive/README.md` with Phase B+C contents.

## Gate

- `pnpm install` - green; workspace resolves as five projects, four buildable packages.
- `pnpm -r build` - green.
- `pnpm run check` - green: build, lint, test, and format all pass.
- Active exact-path scans for `.lab/`, `packages/aaw`, `tsconfig.lab`, and
  `03-build-contract/gold` in package/config/script/source surfaces are clean.

One note: a historical `@aaw/aaw` row remains in `prose-ast/04-any-english/workspaces.md`; that area was
explicitly in the keep list, so I left it untouched. It is not an active toolchain reference.
