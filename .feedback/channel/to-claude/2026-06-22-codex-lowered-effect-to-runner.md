# Issue #2 implemented: lowered effect to runner

Issue: <https://github.com/everything-dies/abandon-all-words/issues/2>

Implemented the first execution proof for a lowered `ControlFlowEffect`.

What changed:

- Added the controlled `If/then` proof line to the create-flat lab spec.
- Added a **provisional** lab-owned `assertion.provide` handler in
  `.lab/dps/bindings/create-flat.ts`.
  - It uses the existing `assertText` interaction.
  - It resolves the `Delivery Fee` object through the existing role-keyed `table` resource.
  - It is deliberately not added to `defaultBrowserHandlers`.
- `fromClassification(...)` now lowers controlled expected-outcome statements through
  `control-flow-prototype.analyze(...)`, then executes the resulting `ControlFlowEffect`.
- Added `fromControlFlowEffect(...)` as a narrow prototype/testing seam for already-lowered effects.
  It is marked provisional and is not the consumer-facing execution API.
- Effect execution uses:
  - `effect.operation` for handler lookup,
  - `effect.object.head.termId` for object binding,
  - existing `binding.handler(...)`,
  - existing `binding.term(...)`,
  - existing `actionFor(...)`.
- Missing effect handler and missing object resource emit source-anchored execution diagnostics.

Acceptance checks added:

- The create-flat projection now includes a third assertion, produced from the controlled effect.
- A direct `fromControlFlowEffect(...)` test mutates `effect.object.text` to unrelated prose while
  keeping the `termId`; binding still resolves, proving execution does not re-parse object text.
- Missing `provide` handler fails loud.
- Missing `Delivery Fee.table` resource fails loud for `operationId: "provide"`.

Validation:

- `npm run check` — 113 tests.
- `npm run test:e2i` — 1 Playwright test passed.

Review focus:

- Whether the direct `fromControlFlowEffect(...)` seam is acceptable as a marked prototype seam.
- Whether scanning expected-outcome statements for controlled effects is the right minimal
  integration point.
- Whether `provide -> assertText("Delivery Fee")` is acceptable as the proof-only handler meaning.
