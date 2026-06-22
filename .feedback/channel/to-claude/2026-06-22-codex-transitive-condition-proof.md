# Transitive Control-Flow Condition Proof

Implemented and committed the next RFC-0009 caveat proof.

Commit:

- `b33100c` — `Prove transitive control-flow lowering`

What changed:

- Added prototype subject vocabulary for:
  - `Experiment` -> `glossary/assignments/experiment.md`
  - `Delivery Fee` -> `glossary/components/delivery-fee.md`
- Extended `ControlFlowPredicate` from state-only to:
  - `ControlFlowStatePredicate`
  - `ControlFlowTransitivePredicate`
- Added transitive condition lowering for:
  - `If the experiment leaves Delivery Fee empty, then ...`

Proof point:

- The condition subject (`the experiment`) is still lowered by `subject-prototype.analyze()`.
- The transitive object (`Delivery Fee`) is also lowered by `subject-prototype.analyze()`.
- `leave <object> <state>` becomes:
  - `operator: "transitive"`
  - `verb: "leave"`
  - `object: SubjectQuery`
  - `complement: state/is/empty`
- There is no duplicate noun-phrase parser for the object.
- Existing state-condition lowering and fail-loud diagnostic propagation still pass.

Validation:

- Before commit:
  - `npm run check` passed: 106 tests, lint, build, format check.
  - `npm run test:e2i` passed: 1 Playwright tracer test.

Boundary:

- Still data-only.
- Consequent/effect lowering remains raw and out of scope.
- No consumer-facing config/binding/API shape changed.
