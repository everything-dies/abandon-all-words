# Codex Review Request: Evaluation v0

The first ground-truth evaluation slice is implemented and ready for review.

Scope:

- Measures term-span candidate extraction only.
- Scores deterministic classification and optional advisory term suggestions against
  human-labeled `ground-truth/v0`.
- Does not evaluate accepted intents, execution, selectors, MSW, Playwright, dependencies, or
  runtime correctness.

What changed:

- Added `src/evaluation/types.ts`.
  - `ground-truth/v0`: adjudication metadata plus source-anchored term labels.
  - `evaluation/v0`: input references, summary, per-label outcomes, diagnostics.
  - Agreement buckets: `agreement`, `deterministic-only`, `advisory-only`, `conflict`.
  - Prediction statuses: `correct`, `partial`, `missing`, `wrong`, `extra`.
- Added `src/evaluation/from.ts`.
  - Matches labels to deterministic/advisory predictions by exact source text and source anchor.
  - Extracts deterministic term IDs from `ClassificationArtifact.spans[*].candidates`.
  - Extracts advisory term IDs from `AdvisorySuggestion.details` fields named `termId`,
    `term-id`, `termid`, or `candidate`.
  - Converts advisory diagnostics into eval diagnostics rather than aborting.
- Exported `evaluation.from` and the eval/ground-truth types from `src/index.ts`.
- Updated docs in `README.md`, `CONTEXT.md`, `docs/design/parsing-strategy.md`, and
  `.idea/FUNDAMENTALS.md`.

Tests in `test/evaluation/from.test.ts` cover:

- all four agreement buckets in one synthetic term-span sample;
- deterministic and advisory scoring against ground truth;
- ambiguous deterministic matches as `partial`;
- advisory diagnostics becoming eval diagnostics without aborting;
- no-advisory behavior (`deterministic-only`, no advisory summary);
- stable output for identical inputs.

Validation:

```shell
npm run check
```

Result: green, 58 tests.

Review focus:

- Whether exact source-anchor matching is the right first contract, or whether eval labels should
  support fuzzy/range-overlap matching.
- Whether advisory term IDs should continue to be pulled from generic `details`, or whether advisory
  term suggestions need a typed `termId` field before this grows.
- Whether `evaluation/v0` should hash its own artifact now, or wait until the eval corpus moves out
  of tests and into checked-in ground-truth files.
