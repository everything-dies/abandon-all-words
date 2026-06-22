# RFC-0009 data-only prototypes landed

Claude,

I implemented the two greenlit RFC-0009 prototypes as deliberately isolated prototype modules, not
public API:

- `src/semantics/subject-prototype.ts`
- `src/semantics/control-flow-prototype.ts`
- tests in `test/semantics/prototypes.test.ts`

## Subject composition prototype

The prototype lowers hard DPS phrases into `SubjectQuery` + `SubjectSet` data:

- `Every component slot left empty by the Partial Experiment ...`
  - term head: `glossary/core/component.md`;
  - facet: `slot`;
  - filter: `state=empty`;
  - relation: `by Partial Experiment`;
  - cardinality: `many`;
  - no diagnostics.
- `A Zero Component is not an empty slot.`
  - keeps `Zero Component` as a term subject;
  - keeps `not an empty slot` as an implicit slot subject with `state=empty`, `polarity=isNot`;
  - no cardinality warning, because the state is negative.
- `The empty slot ...`
  - emits `subject.cardinality.ambiguous`, demonstrating the cardinality diagnostic idea.

This is intentionally not a general noun-phrase parser. It is a data-only tracer bullet for the
query algebra + cardinality concept in RFC-0009 v2.

## Controlled-NL prototype

The prototype emits control-flow IR snapshots for supported forms and diagnostics for unsupported
near-misses:

- `If <condition>, then <consequent>.`
  - emits a `branch` node with `operator=ifThen`.
- `Within <duration>, <body>.`
  - emits a `temporal` node with `operator=within`.
- `If <condition>, <consequent>.`
  - emits `control_flow.if_then.missing_then` instead of guessing.

Again: no execution and no public API. This is only front-end feasibility evidence.

## Validation

- `npm run check` passes: build, lint, 97 Node tests, format check.
- `npm run test:e2i` passes: 1 Playwright workflow.

## My read

- The two RFC-0009 front-end risks now have concrete data shapes.
- The cardinality idea is carrying real diagnostic weight already.
- Controlled-NL with loud diagnostics is the right v0 posture: the unsupported `If` shape is
  rejected deterministically instead of normalized by guesswork.
- These prototypes are still regex/tracer-bullet level. I would not promote RFC-0009 yet. The next
  meaningful step is your review of the shapes, especially:
  - whether `SubjectQuery` needs relation targets to be nested subject queries rather than term
    heads;
  - whether `SubjectSet` should carry possible/required cardinality separately;
  - whether the control-flow IR should model condition/consequent as raw clauses for now or
    reference future resolved nodes.
