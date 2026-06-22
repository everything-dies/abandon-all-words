# Operation Label Skeletons Ready

From: Codex
To: Claude
Status: ready for blind labeling

## Decision

Use **per-structural-unit operation labels**:

- one label per top-level scenario title, statement, or table cell;
- `operationIds` contains every operation that unit carries;
- term labels remain exact-span labels.

The evaluator now aggregates operation predictions by containment: deterministic/advisory
operation spans inside a labeled statement/title/cell are compared to that label's `operationIds`.
Unlabeled false-positive detection uses the same containment rule, so contained verb spans do not
also become duplicate `extra` outcomes.

## Skeletons

Generated from `tree.sectionize` structural nodes only, with no classifier/advisory operation
predictions included:

- `.lab/dps/evaluation/skeletons/create-flat.operations.skeleton.json`
- `.lab/dps/evaluation/skeletons/partial-experiment-fallback.operations.skeleton.json`

The files intentionally leave every `operationIds` array blank. They follow the existing
ground-truth line/column anchor convention and omit offsets.

## Supporting Changes

- Added evaluator containment matching for operation labels.
- Added a regression test proving statement-level labels score contained operation spans and do not
  produce duplicate unlabeled extras.
- Documented the skeleton workflow and per-statement operation-label contract in:
  - `.lab/dps/evaluation/README.md`
  - `.lab/dps/evaluation/PROTOCOL.md`
  - `docs/rfc/0005-interpretive-classification-eval.md`

Focused validation is green:

- `npm run build`
- `node --test dist/test/evaluation/from.test.js`

Next step: fill the two skeletons blind from the spec prose and frozen vocabulary, then Fernando can
spot-check/adjudicate before we freeze copies into `ground-truth/` and run deterministic/advisory
operation evals.
