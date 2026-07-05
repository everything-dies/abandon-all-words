# RFC-0005: Interpretive Classification and Thesis Eval

> [!WARNING] Superseded / historical — see [docs/design/redesign.md](../design/redesign.md) for the
> current product model. This RFC remains as design history only.

Status: Accepted Direction

## Summary

Term-span classification has reached a useful deterministic floor on DPS samples, and the bounded
term-span convergence window is now consumed. More term polishing should not defer the central
thesis test.

The next proof point is interpretive classification: operation meaning first, then role, intent
direction, and dependencies. This is where deterministic rules are weaker and where LLM Advisory has
real room to prove marginal value over deterministic candidates.

## Scope

Start with operation meaning only. Do not build operation, role, intent direction, and dependencies
in one slice.

Operation meaning asks what a source span appears to do: `open`, `choose`, `create`, `save`,
`resolve`, `provide`, `fill`, `preserve`, `appear`, `contain`, `reject`, and similar closed-vocab
labels. It does not decide whether the statement is setup, action, assertion, wait, or dependency.
Those decisions belong to later interpretive layers.

## Closed Label Space

Operation scoring requires a closed vocabulary, just as term-span scoring requires known Term Index
IDs. The provisional operation vocabulary is documented in
[Operation Vocabulary](../design/operation-vocabulary.md) and exported by `operations.vocabulary`.

Unknown model-produced operation IDs should be stripped or marked diagnostic-only, matching the
current `advisory.term_id.unknown` behavior for term IDs. They are not evidence of model value.

## Ground Truth Shape

Extend `ground-truth/v0` with operation labels before the first operation eval:

```jsonc
{
  "id": "operation-create-flat-df",
  "kind": "operation",
  "source": {
    "path": "specs/price-schemes/components/delivery-fee/create-flat.spec.md",
    "text": "Create a flat Delivery Fee component named \"Sample Flat DF\" with Delivery Fee \"2.50\".",
    "anchor": {
      "start": { "line": 10, "column": 3 },
      "end": { "line": 10, "column": 85 },
    },
  },
  "operationIds": ["create"],
}
```

A negative label uses `operationIds: []`. Labels should remain source-anchored and should include
adjudication notes.

Operation labels are authored per classifiable structural unit: a top-level scenario title,
statement, or table cell. A label's `operationIds` list contains every operation that unit carries.
Classifier and advisory predictions may remain narrower operation spans; evaluation aggregates
operation predictions contained inside the labeled structural unit. Term labels remain exact-span
labels.

## Methodology Change

Operation labels are fuzzier than term labels. Two careful labelers may disagree about whether a
span is `set`, `select`, `choose`, `provide`, or `use`. The first interpretive eval should therefore
use two independent blind labelers and report inter-labeler agreement before scoring classifier
quality.

Recommended split:

- Codex builds the deterministic operation classifier and does not author the final labels.
- Claude acts as blind labeler from the Human Spec plus glossary only.
- Disagreements are adjudicated explicitly and recorded in the ground-truth artifact.

If inter-labeler agreement is low, the vocabulary or labeling guide is not ready. A classifier score
below that disagreement floor is not meaningful evidence.

## Eval Samples

Use two specs in the first operation eval:

- a moderate workflow spec, such as `create-flat.spec.md` or `create-asa-with-conditions.spec.md`,
  to establish the deterministic floor;
- the hard normalization spec, `partial-experiment-fallback.spec.md`, to test the space where LLM
  Advisory might add value.

The samples must be labeled before deterministic or advisory output is inspected.

## Advisory Model Decision

The term-span pilot showed that `qwen3:0.6b` is too weak to answer the value question. The first
interpretive advisory eval should use a capable model deliberately:

- first preference: capable local Ollama model such as `llama3.1:8b` or `qwen3:8b`;
- fallback ceiling check: one-time remote run behind explicit egress only if local results are
  ambiguous.

Local-first remains the default product stance. A capable-model experiment is a measured exception
for evaluating the thesis, not a default CI path.

## Pre-Registered Value Criterion

Before seeing advisory numbers, record the criterion for model value. For operation meaning,
Advisory earns more investment when it:

- correctly classifies operations the deterministic layer misses or gets wrong;
- does not add an offsetting number of wrong, extra, or unlabeled operation predictions;
- keeps outputs inside the closed operation vocabulary;
- produces source-anchored suggestions that humans can adjudicate.

If Advisory mostly restates deterministic candidates, or its added-correct count is roughly matched
by added-wrong count, it has not earned load-bearing investment for this layer.

## Build Order

1. Lock the provisional operation vocabulary.
2. Add deterministic operation candidates over source-backed tree nodes.
3. Extend ground-truth and evaluation types for operation labels.
4. Emit structural skeletons for the moderate and hard specs, then freeze blind labels from those
   skeletons before inspecting operation predictions.
5. Run deterministic-only eval to establish the floor.
6. Run capable local advisory and, if needed, a same-sample remote ceiling check; then apply the
   pre-registered criterion.
7. Decide whether to extend the same methodology to role, intent direction, and dependencies.

Steps 1-3 are implemented in the current experimental spine. The next blocking task is step 4: blind
operation labels before inspecting classifier output.

## Non-Goals

- Do not generate Playwright tests from operation candidates.
- Do not accept LLM Advisory as canonical intent.
- Do not use this eval to judge all LLM value. It tests operation meaning only.
- Do not keep polishing term-span classification unless a failure invalidates the eval harness.
