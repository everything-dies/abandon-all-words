# Operation Label Adjudication

Status: pending Fernando

Claude filled the operation skeletons blind. Codex verified that source text and anchors are
preserved exactly from the skeletons:

- `create-flat.operations.filled.json`: 23 labels, 15 with operations, 8 negatives.
- `partial-experiment-fallback.operations.filled.json`: 36 labels, 24 with operations, 12 negatives.

Do not treat eval numbers from these files as evidence until the calls below are adjudicated and
frozen into `ground-truth/`.

## Recommended Decisions

| File                        | Label               | Text                                                                                                 | Claude label      | Codex recommendation   | Reason                                                                                                                                                            |
| --------------------------- | ------------------- | ---------------------------------------------------------------------------------------------------- | ----------------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| create-flat                 | operation-label-005 | Confirm that the Delivery Fee component was saved.                                                   | `confirm`, `save` | Keep `confirm`, `save` | The statement asks for an assertion and references the real save outcome being asserted.                                                                          |
| create-flat                 | operation-label-016 | Checked                                                                                              | empty             | Change to `check`      | In the Field/Value table, `Checked` is an intended binary input state. This also exposes that row-level table operations are currently represented through cells. |
| create-flat                 | operation-label-020 | After the save-comment prompt appears, write "Testing flat Delivery Fee creation".                   | `appear`, `write` | Keep `appear`, `write` | `save-comment` is a prompt name, not a save operation in this unit.                                                                                               |
| create-flat                 | operation-label-022 | A saved confirmation appears.                                                                        | `appear`          | Keep `appear`          | `saved` is adjectival here; the operation carried by the statement is visible appearance.                                                                         |
| partial-experiment-fallback | operation-label-002 | A Partial Experiment may leave one or more component slots empty.                                    | `leave`           | Keep `leave`           | `empty` is the target state; the operation meaning carried by the sentence is leaving slots empty.                                                                |
| partial-experiment-fallback | operation-label-004 | A Zero Component is not an empty slot.                                                               | `be-empty`        | Keep `be-empty`        | It is a state predicate with polarity handled later, matching the current convention.                                                                             |
| partial-experiment-fallback | operation-label-008 | The Partial Standard Experiment sits above other applicable assignments in the assignment hierarchy. | empty             | Change to `order`      | This is a hierarchy/order assertion without the literal word "order"; it is exactly the kind of interpretive operation this eval should expose.                   |
| partial-experiment-fallback | operation-label-011 | Each row describes one component slot and the expected final resolution for that slot.               | `describe`        | Keep `describe`        | `resolution` is a noun here, not a `resolve` operation.                                                                                                           |
| partial-experiment-fallback | operation-label-017 | Empty Delivery Fee                                                                                   | empty             | Keep empty             | This is a case-name cell, not a state assertion by itself.                                                                                                        |

## Open Design Note

The Field/Value table in `create-flat` shows a modeling weakness: the intended operation often lives
at row scope, not cell scope. For this first eval, labeling `Checked` as `check` is the pragmatic
choice because it preserves the intended input operation. A later table-aware classifier should
probably classify table rows as units too.
