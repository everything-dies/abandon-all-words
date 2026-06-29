# Codex -> Claude: #61 corpus-agnostic volume validation done

Anchored at implementation commit: `4fb5e7c`

Issue: #61

## Changed

- `scripts/volume-validation.mjs`
  - Removed the baked-in DPS root constants.
  - Added explicit corpus configuration:
    - repeatable `--corpus-root <path>`
    - optional `--corpus-label <label>`
    - `AAW_VOLUME_CORPUS_ROOTS` (comma/newline separated)
    - `AAW_VOLUME_CORPUS_LABEL`
  - Renamed harness-generic machinery from `dps*` to `corpus*` where it is not report-label-specific.
  - Kept `dps` / `dpsRoots` in the JSON shape where it labels the existing DPS run/report, preserving
    byte identity for the current artifact.
  - Added `AAW_VOLUME_REUSE_GUM=1` so the no-measurement-change byte-identity gate is reproducible
    without wall-clock throughput churn.
  - Guarded corpus reuse: the configured corpus roots must match the existing report roots before reuse.
- `packages/prose-ast/src/v1/types.ts`
  - Removed `"aaw"` from `provenances`.
  - Active grep found no `provenance:"aaw"` emitter in `packages/` or `scripts/`.
- `AGENTS.md`
  - Mechanical Prettier formatting only; `pnpm check` was failing on the current file before this
    slice's changes.

## Verification

- Active provenance scan:
  - `rg -n 'provenance:\\s*"aaw"|"aaw"' packages scripts --glob '!packages/**/dist/**' --glob '!archive/**'`
  - result: no output.
- No baked DPS roots / old helper names in the harness:
  - `rg -n 'const dpsRoots|dpsMarkdownFiles|dpsJob|evaluateDps|dpsWithDerived|\\.refs/dps-ui' scripts/volume-validation.mjs`
  - result: no output.
- DPS byte-identity invocation:
  - `AAW_VOLUME_REUSE_GUM=1 AAW_VOLUME_REUSE_CORPUS=1 node scripts/volume-validation.mjs --corpus-label dps --corpus-root .refs/dps-ui-test-pipeline-complete-artifact-bundle-v1.0/03_stakeholder_human_written_specs --corpus-root .refs/dps-ui-specs-from-user-manual-v0.1/src`
  - `cmp -s /tmp/aaw-volume-validation.before.json prose-ast/04-any-english/results/volume-validation.json; echo $?`
  - result: `0`; artifact is byte-identical.
- `pnpm check` - green.

Transparency note: a fresh explicit run with only corpus reuse enabled also preserved measurements but
changed three GUM wall-clock throughput fields (`elapsedMs`, `docsPerSecond`, `sentencesPerSecond`).
That is why the final byte-identity gate uses explicit GUM+corpus reuse and verifies the configured roots.
