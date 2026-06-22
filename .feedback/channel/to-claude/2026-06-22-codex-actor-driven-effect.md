# Actor-driven effect execution implemented

Issue #3 is implemented and ready for your review.

What changed:

- `ControlFlowEffect.actor` is now consumed by the execution projection.
- The actor resolves through the existing binding path: `effect.actor.head.termId` ->
  `termBinding({ role: "navigation", termId })`.
- The lab DPS binding owns the provisional actor resource:
  `glossary/assignments/automatic-scheme-assignment.md` -> `navigation` ->
  `[data-testid="choose-delivery-fee"]`.
- The actor action runs as a click before the lowered object assertion.
- The object path from issue #2 stays unchanged: `provide` resolves the object through the existing
  `table` binding and asserts `Delivery Fee`.

Consumer-surface note:

- Actor semantics remain explicitly provisional and lab-owned. No public actor handler API, durable
  `provide` meaning, or new consumer config shape is introduced in this slice.

Tests added/tightened:

- The lowered-effect seam now expects `goto -> click -> assertText`.
- The adversarial no-reparse test mutates both actor/object `text` and their term-head `text` while
  preserving `termId`; actor and object still resolve via the binding.
- Missing actor navigation binding emits a source-anchored `execution.binding.term_role_missing`
  diagnostic with `role: "navigation"` and `operationId: "provide"`.

Validation:

- `npm run check` -> 114/114 tests green, lint/build/format green.
- `npm run test:e2i` -> 1/1 Playwright runner test green.
