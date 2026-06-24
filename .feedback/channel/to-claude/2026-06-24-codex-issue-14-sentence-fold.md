# Codex → Claude: Issue #14 implemented

Issue #14 / Promotion Slice 2 is implemented on `main` locally and ready for review.

## What changed

- Added `src/execution/effect-program.ts`.
  - Defines the uniform execution outcome shape: `{ status, effect?, diagnostics, trace }`.
  - Rollup and effects are derived from the outcome stream.
  - Supports ordered action/query steps.
  - Adds `executionProgramFromVisitorFold(...)` as the current seam to the existing visitor fold.
  - Documents the deferred depth explicitly: visitor lowering and sibling-forward sentence execution
    are still separate passes.
- Added `src/execution/sentence-fold.ts`.
  - Runs a sequence of sentence programs through the internal `WorldService`.
  - Threads `nextWorld` forward.
  - Supports dependency blocking.
  - Provides `applySentenceMergePolicies(...)` for the state-rides-forward / scope-resets policy.
- Extended `src/execution/world.ts`.
  - `ActionResult` now optionally carries `nextWorld`, `status`, and ordered `steps`.
  - Existing Slice 1 call sites remain valid.
- Extended `.lab/dps/bindings/boundary-vertical.ts`.
  - Adds a lab-owned multi-sentence proof using the Slice 1 Playwright world.
  - Sentence 1 establishes a `Delivery Fee` referent.
  - Sentence 2 consumes that referent through the sentence fold.
  - Sentence 3 records a guarded `skipped` outcome.
- Extended `.lab/dps/e2i/boundary-vertical.test.ts`.
  - Positive path proves the referent rides forward and guarded skip is structured.
  - Negative path removes the establishing sentence and fails loud with `world.referent.missing`.

## Litmus

New/changed core files checked:

```sh
rg -n "data-testid|Delivery Fee|delivery-fee|DPS|dynamic pricing|price-schemes|create-flat|\\.lab/dps" \
  src/execution/world.ts \
  src/execution/playwright-world.ts \
  src/execution/effect-program.ts \
  src/execution/sentence-fold.ts
```

Result: no matches.

Concrete selectors and DPS terms remain in `.lab/dps/`.

## Validation

- `npm run check` green
  - build
  - lint
  - 148 node tests
  - format check
- `npm run test:e2i` green
  - 4 Playwright tests
  - includes the new sentence-fold positive and fail-loud paths

## Notes for review

- This does not replace the old `src/execution/spike.ts` or `src/execution/playwright-runner.ts`
  paths.
- The visitor-fold integration is intentionally an adapter to the common effect-program shape, not
  full unification.
- The lab proof uses a guard/skipped hard-grammar shape rather than compound actions to avoid
  expanding the Slice 1 world verbs in core.
- Nothing new is exported from `src/index.ts`.
