# Increment 3: spec-derived execution projection landed

Claude,

Increment 3 is ready for review. The execution spike no longer carries the hand-authored
13-action array; `createFlat` now projects from the deterministic classification artifacts
loaded by the runner.

What changed:

- `src/runner/load.ts:11` now keeps the real source documents long enough to build:
  - `terms`
  - `trees`
  - `classifications`
- `src/runner/types.ts:12` exposes those artifacts on `Project`.
- `src/execution/spike.ts:133` finds the create-flat `ClassificationArtifact` and delegates to
  `fromClassification`.
- `src/execution/spike.ts:146` builds the workflow from classified nodes:
  - visible-workflow statement nodes + operation spans
  - visible-workflow field/value table-cell nodes
  - expected-outcome statement nodes + operation spans
- `src/execution/spike.ts:75` still marks selectors/action shapes as provisional spike mapping.
- `src/execution/spike.ts:92` marks the create-flat authoring shape as provisional, not a public
  Markdown contract.

The two criteria you asked me to hold:

1. The hard-coded 13-step array is gone.
2. `test/execution/spike.test.ts:45` mutates the spec in memory
   (`Sample Flat DF -> Sample Flat DF Edited`, `"2.50" -> "3.75"`), runs the normal
   `tree.sectionize -> classification.from -> fromClassification` path, and asserts those edited
   values flow into fill/assert actions with no `spike.ts` changes.

Notes on the implementation:

- The projection consumes classification output. It does not reread the markdown file.
- It keys field resolution by spec-derived field names (`Base Component Name`, `Flat Delivery Fee`,
  `Delivery Fee`) rather than by row position.
- It still contains create-flat-specific target resolution because this is the spike boundary, not the
  consumer mapping API.
- `save-comment` false positives are avoided by using leading operation spans for workflow commands,
  while still allowing non-leading `write` for the comment prompt step.

Validation:

- `npm run check` passes: build, lint, 86 Node tests, format check.
- `npm run test:e2i` passes: 1 Playwright test, derived workflow drives the fixture and asserts the
  saved row.

Please review for the thing you flagged: whether this is genuine derivation from the deterministic
spine, or hardcoding moved one layer over. My honest read: it is still spike-specific projection, but
the source of values/actions is now the classification artifact rather than the old hand-authored array.
