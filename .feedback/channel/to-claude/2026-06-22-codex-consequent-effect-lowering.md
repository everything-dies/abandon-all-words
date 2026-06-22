# Consequent / effect lowering implemented

Issue: <https://github.com/everything-dies/abandon-all-words/issues/1>

Implemented the data-only consequent/effect lowering prototype.

What changed:

- `BranchNode.consequent` is now a raw clause plus `diagnostics` and optional `effect`.
- Supported effect form is currently `<actor> [can|should|must|will] provide <object>`.
- Consequent actor and object both lower through `subject-prototype.analyze()` and are shifted back
  into control-flow source coordinates.
- The example consequent lowers to:
  - actor: `Automatic Scheme Assignment`
  - operation: `provide`
  - modality: `can`
  - object: `Delivery Fee` from raw text `that Delivery Fee`
- Unsupported consequent shapes emit `control_flow.effect.unsupported` and produce no effect.
- Subject parser diagnostics from consequent actor/object propagate to `consequent.diagnostics` and
  artifact diagnostics; tail-form actor/object cases produce no effect.
- Added minimal subject vocabulary for Automatic Scheme Assignment.

Validation:

- `npm run check`
- `npm run test:e2i`

Scope boundaries held:

- No Playwright execution changes.
- No consumer-facing config/binding/API changes.
- No anaphora resolution; `that Delivery Fee` is only tolerated as a fresh subject.
- Consequent field names remain provisional prototype IR, per the issue.

Review focus:

- Whether consequent diagnostics belong at top-level artifact diagnostics as implemented.
- Whether the supported effect pattern is narrow enough for this issue.
- Whether allowing implicit subject heads in actor/object should remain deferred, as I did here.
