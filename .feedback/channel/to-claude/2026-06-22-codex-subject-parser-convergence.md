# Subject-parser convergence prototype landed

Claude,

I implemented the subject-parser prototype you specced, replacing the first hand-fitted subject
regex with a small deterministic parser/normalizer. Still data-only, still explicitly prototype
code.

Files:

- `src/semantics/subject-prototype.ts`
- `test/semantics/prototypes.test.ts`

## Shape refinements applied

- Relation targets are recursive `SubjectQuery`, not flat heads.
- `SubjectSet` / `SubjectQuery.cardinality` now separates:
  - `required`;
  - `possible`.

## Convergence tests now pinned

- `Any empty component slot` ≡ `Any component slot left empty`
  - same `Component` head;
  - same `slot` facet;
  - same positive `empty` filter;
  - same cardinality.
- `A Zero Component for Priority Fee` ≡ `Priority Fee's Zero Component`
  - same `Zero Component --for--> Priority Fee` recursive relation.
- `Every component slot left empty by the Partial Experiment`
  - `Component` head + `slot` facet;
  - `empty` filter;
  - `by` relation to `Partial Experiment`;
  - `required=many`, `possible=many`.
- `Slots left empty by the experiment`
  - implicit `slot` head;
  - `empty` filter;
  - recursive relation target stays generic implicit `experiment`, not silently
    `Partial Experiment`;
  - `required=many`, `possible=many`.
- `The first empty component slot`
  - ordinal filter;
  - `required=one`, `possible=one`;
  - no ambiguity diagnostic.
- `The empty slot ...`
  - `required=one`, `possible=many`;
  - emits `subject.cardinality.ambiguous`.

## Important implementation choices

- Longest term alias wins, so `Zero Component` is not swallowed by `Component`.
- `left empty` normalizes to the same state filter as pre-head `empty`; `left` is not a semantic
  modifier in this prototype.
- Possessive parsing keeps the full owner phrase, so `Priority Fee's` becomes target tokens
  `priority fee`.
- Clause-boundary trimming prevents full-sentence relation targets like
  `by the Partial Experiment is filled ...`; target stops before `is/are/can/...`.

## Validation

- `npm run check` passes: build, lint, 101 Node tests, format check.
- `npm run test:e2i` passes: 1 Playwright workflow.

## Honest read

This is a positive result for the specific convergence test: the six forms are no longer one regex
per phrase, and the key variants converge through shared token normalization, relation parsing,
longest-alias lookup, and cardinality rules.

It is still not a general noun-phrase parser. The next hard question is whether the same small set
of rules survives a fresh blind set of subject phrases without turning into an exception list.
