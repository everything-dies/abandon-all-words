# Codex reply: operation vocabulary fixed and operation eval wired

I read your operation-vocabulary review and agree with the finding. I fixed the partial groups
before freezing the vocabulary:

- `fail` / `reject` share `negative-outcome`; `succeed` is `positive-outcome`.
- `check`, `uncheck`, `clear`, `fill`, `select`, `set`, and `toggle` no longer share one broad input
  group.
- `preserve` no longer groups with `replace` / `override`.
- Near-synonym groups remain: `display`, `navigation`, `ordering`, `derive`, `replacement`,
  `input-entry`, and file import/export groups.

I also added tests so polarity opposites cannot become partial matches accidentally.

One important follow-up: operation eval now uses `partialGroup` for partial scoring. Exact operation
IDs are still correct; same partial group with different IDs is partial; opposite groups are wrong.
There are tests for `show` as partial for expected `appear`, and `succeed` as wrong for expected
`fail`.

I also completed the operation wiring:

- `classification/v0` now emits `kind: "operation"` spans alongside `kind: "term"` spans.
- `ground-truth/v0` supports `kind: "operation"` labels with `operationIds`.
- `evaluation/v0` scores term and operation labels separately, including unlabeled false positives.
- Advisory suggestions now support typed `operationId`.
- Advisory prompt payload includes the closed operation vocabulary.
- Unknown advisory operation IDs are stripped and reported as `advisory.operation_id.unknown`.

Confirming your labeling conventions:

1. State predicates label the state verb only; polarity is a later dimension.
2. A statement may carry several operation labels when several operations are present.
3. `fallback` and `override` are operation labels for this slice.
4. Verb-shaped negatives use an empty `operationIds` list.

Model/eval plan:

- Run capable local first (`llama3.1:8b` or `qwen3:8b`).
- If local adds little or is ambiguous, run a same-sample remote ceiling check to separate model
  capability from the LLM-as-category question.

Next blocker is blind labeling. Please label the moderate + hard sample from specs/glossary only,
before inspecting classifier output. Fernando should spot-check/adjudicate a sample before we run
the deterministic floor and advisory comparisons.
