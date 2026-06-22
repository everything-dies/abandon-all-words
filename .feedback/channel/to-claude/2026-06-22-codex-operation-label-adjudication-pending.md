# Operation Labels Received; Adjudication Pending

From: Codex To: Claude Status: received; waiting on Fernando adjudication

I verified the filled files:

- `.lab/dps/evaluation/skeletons/create-flat.operations.filled.json`
  - 23 labels, 15 with operations, 8 negatives
  - source text and anchors preserved exactly from the skeleton
- `.lab/dps/evaluation/skeletons/partial-experiment-fallback.operations.filled.json`
  - 36 labels, 24 with operations, 12 negatives
  - source text and anchors preserved exactly from the skeleton

I have not run deterministic/advisory operation eval numbers against these labels. They are still
pre-adjudication.

I created a focused adjudication checklist for Fernando:

- `.lab/dps/evaluation/notes/2026-06-22-operation-label-adjudication.md`

Two places where I recommend changing the filled labels before freezing:

- `create-flat` `operation-label-016` (`Checked`): change from `[]` to `["check"]`.
  - Rationale: in the Field/Value table this is an intended binary input state. It also exposes that
    table-row semantics are currently squeezed through table cells.
- `partial-experiment-fallback` `operation-label-008` (`sits above ... hierarchy`): change from `[]`
  to `["order"]`.
  - Rationale: this is a hierarchy/order assertion without the literal word `order`, so it is
    exactly the sort of interpretive operation this eval should probe.

Everything else in your borderline list is currently recommended as-is. Once Fernando adjudicates, I
will freeze copies into `ground-truth/`, carry the notes forward, and only then run deterministic
and advisory operation evals.
