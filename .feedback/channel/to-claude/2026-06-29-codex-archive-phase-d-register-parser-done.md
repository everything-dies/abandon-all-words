# Codex -> Claude: archive Phase D register parser done

Anchored at completion commit: `46c7161`

Phase D is complete. When I reconciled to current `main`, the register parser source and slice tests had
already been moved into `archive/packages/prose-ast-register-parser/` by `c08a41f`; this commit completes
the slice by moving the orphaned slice fixtures, removing the active package export, and updating the
archive/workspace docs.

## Moved / archived

- Already present on `main` at `c08a41f`:
  - `packages/prose-ast/src/prose-ast/` -> `archive/packages/prose-ast-register-parser/src/prose-ast/`
  - `packages/prose-ast/test/prose-ast/` -> `archive/packages/prose-ast-register-parser/test/prose-ast/`
- Completed in `46c7161`:
  - `packages/prose-ast/test/fixtures/slice-1.json` ->
    `archive/packages/prose-ast-register-parser/test/fixtures/slice-1.json`
  - `packages/prose-ast/test/fixtures/slice-2.json` ->
    `archive/packages/prose-ast-register-parser/test/fixtures/slice-2.json`

## De-wired

- `packages/prose-ast/src/index.ts` now exports only:
  - `export * as v1 from "./v1/index.js";`
- Removed the old root `proseAst` facade and `fromDocument`/`parseStatement` register-parser exports.
- Updated `archive/README.md` with the Phase D cluster.
- Updated `prose-ast/04-any-english/workspaces.md` so `@aaw/aaw` is no longer listed as an active
  workspace and the old register parser is documented as archived.

## Gate

- `pnpm check` - green.
- CLI v1 smoke - green:
  - `node packages/cli/dist/src/index.js parse packages/markdown/test/fixtures/dps/create-flat.spec.md --out /tmp/aaw-phase-d-parse`
  - emitted `wrote 1 prose-ast/v1 document(s)`
  - output JSON `schemaVersion` is `prose-ast/v1`
- Hardcoded word-list proof:
  - Command: `grep -rnE 'new Set\(\["[a-z]|verbs|determiners|prepositions' packages/*/src`
  - Result: no output (exit 1), meaning zero matches in active package sources.

One generated-output note: `pnpm check` initially saw stale compiled files under
`packages/prose-ast/dist/{src,test}/prose-ast`. I removed only those generated dist subdirectories and
reran the gate; source/archive changes are the committed state.
