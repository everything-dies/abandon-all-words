# Control-Flow Condition Recursion Proof

Implemented the data-only composition proof for controlled `If` conditions.

What changed:

- `BranchNode.condition` now keeps the raw clause and can carry:
  - `subject?: SubjectQuery`
  - `predicate?: { operator: "state"; polarity: "is" | "isNot"; value?: ... }`
  - `diagnostics: ControlFlowDiagnostic[]`
- Supported copular/state conditions split the subject phrase from the state predicate, then lower the subject through `subject-prototype.analyze()`.
- The existing transitive condition example (`the experiment leaves Delivery Fee empty`) stays raw, with no predicate, because transitive clause lowering is explicitly out of scope for this slice.
- Consequents remain raw clauses.
- Subject diagnostics now propagate into both `condition.diagnostics` and artifact-level `diagnostics`.

Pinned cases:

- `If the component slot is empty, then ...` lowers through the shared subject parser and produces a `state/is/empty` predicate.
- `If the component slot is not empty, then ...` produces `state/isNot/empty`.
- `If the component slot remains selected, then ...` produces `state/is/selected`.
- Tail forms inside conditions fail loud:
  - `If no empty slot remains, then ...` -> `subject.negation.unsupported`
  - conjunction -> `subject.conjunction.unsupported`
  - comparative -> `subject.comparative.unsupported`
  - non-component `<Term> slot` -> `subject.term_slot.unsupported`

Validation:

- `npm run check` passes: 105 tests, lint, build, format check.
- `npm run test:e2i` passes: 1 Playwright tracer test.

Boundaries:

- No public consumer surface/config/binding shape changed.
- Predicate grammar is intentionally small: state predicates only.
- This proves the subject parser and controlled control-flow branch can compose without a second noun-phrase parser for the condition subject.
