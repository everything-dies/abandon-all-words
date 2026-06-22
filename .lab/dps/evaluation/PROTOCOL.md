# DPS Evaluation Protocol

This protocol defines how DPS ground-truth eval samples should be created and interpreted.

## Evidence levels

### Pilot

A pilot sample is useful for exercising the eval harness, finding obvious failure classes, and
checking whether the output format supports review. Pilot numbers may be discussed, but they should
not be treated as product evidence.

A sample is a pilot if the label author inspected classifier or advisory output before finalizing
the ground truth.

### Audit-grade

An audit-grade sample is labeled independently from the classifier and advisory outputs. It can be
used to compare deterministic classification and model advisory behavior.

Requirements:

- label from the Human Spec and glossary only;
- do not inspect classifier spans, advisory suggestions, or previous eval outcomes before labels are
  frozen;
- include positive term spans, negative term-shaped spans, table cells, quoted literals, ambiguous
  aliases, and known disagreement zones;
- record the adjudicator and labeling notes in the ground-truth artifact;
- run deterministic and advisory evals only after the labels are frozen.

## Labeling Rules

- A positive term label means the span should resolve to one or more glossary term IDs.
- A negative term label uses `termIds: []` and means the span looks like a term but should not be
  treated as spec-level glossary meaning.
- Quoted user values, component names, comments, and literal text are negative unless the spec is
  explicitly asserting the meaning of the quoted term itself.
- UI navigation labels may be positive when the label corresponds to a glossary concept, but the
  label should be anchored to the visible phrase, not to the whole sentence.
- If the author is unsure, include a note in adjudication rather than silently excluding the span.

## Decision Criteria

For term-span evals, deterministic classification and advisory are judged separately.

Term-span convergence should be bounded so deterministic polishing does not defer the interpretive
thesis test. After the 2026-06-22 ASA sample, run at most two more blind term-span samples. If a new
blind sample lands at 95% or higher before fixes and exposes no more than one new deterministic
failure class, term-span classification is converged enough and work should move to interpretive
classification. If both samples expose materially new classes, fix only general failure classes,
record them, and move on unless the failures invalidate the eval harness itself.

Deterministic classification is useful when:

- most positives are correct;
- extras cluster into explainable deterministic fix classes;
- missing spans identify concrete glossary or lookup improvements.

Advisory earns more investment at the term-span layer only when:

- advisory-only correct positives outnumber advisory extras and wrong IDs;
- advisory reduces deterministic misses without adding significant false positives;
- advisory `termId` values are known Term Index IDs or are recorded as unresolved/diagnostic;
- advisory failures are diagnostics, not aborted runs.

A weak advisory result at the term-span layer is not a thesis failure. Term lookup is where
deterministic code is strongest. The stronger LLM value hypothesis belongs to later interpretive
layers: operation meaning, role, intent direction, dependencies, and authoring ambiguity.

Unknown model-produced IDs are not evidence of value. They should be counted as wrong, extra,
unresolved, or diagnostic until validated against the Term Index.

## Operation-Label Evals

Operation labels use the same evidence levels as term-span labels, but they are fuzzier and require
a closed operation vocabulary before scoring. For the first operation eval:

- label structural units before inspecting classifier or advisory output;
- use one operation label per classifiable structural unit: top-level scenario title, statement, or
  table cell;
- use only IDs from `operations.vocabulary`;
- include verb-shaped negatives with `operationIds: []` when quoted literals or values should not
  count as operations;
- allow multiple operation IDs for one source when the unit truly carries multiple operations;
- label state predicates as the operation only, leaving polarity for a later intent-direction
  dimension;
- label `fallback` and `override` as operations in this slice, leaving relationship/dependency
  meaning for later;
- report inter-labeler agreement before treating classifier or advisory scores as evidence.

Evaluation compares statement-level operation labels to operation spans contained inside that
statement, title, or table cell. Term labels remain exact-span labels.

Operation partial scoring is conservative. Only near-synonym `partialGroup` matches can score as
partial. Polarity or direction opposites, such as `succeed` versus `fail`, must score as wrong.

## Dependency Evals

Dependency labels test relationships between already-frozen structural units. They are not term or
operation labels. They answer whether one unit depends on another unit to make sense, execute in the
right order, consume produced state, or stay guarded by a condition.

Use `dependency-ground-truth/v0` skeletons from [skeletons/](./skeletons/). A dependency skeleton
contains:

- `units`: frozen source units copied from adjudicated operation-label ground truth;
- `edgeKinds`: the closed dependency edge vocabulary;
- `dependencies`: initially empty, to be filled by the blind labeler.

Direction is fixed:

- `from` is the dependent, consumer, guarded unit, or later unit;
- `to` is the prerequisite, provider, guard, context, or earlier unit.

Closed dependency edge kinds:

- `after`: `from` should happen after `to` in the user/business flow;
- `requires`: `from` requires `to` to be true or available;
- `waitsFor`: `from` waits for `to` to complete, appear, or become stable;
- `uses`: `from` consumes a value, object, choice, or state provided by `to`;
- `guards`: `from` is applicable only under the condition described by `to`.

Dependency labels should be sparse. Do not label every chronological adjacency. Prefer edges that
would matter to an executor, normalizer, or test generator. If a relationship is merely document
order and carries no execution or semantic dependency, leave it unlabeled.

Dependency labels are fuzzier than operation labels. The first dependency eval should use blind
labeling plus human spot adjudication before any deterministic or advisory dependency output is
treated as evidence.
