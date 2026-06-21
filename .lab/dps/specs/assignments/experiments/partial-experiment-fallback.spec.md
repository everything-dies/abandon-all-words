# Resolve a Partial Experiment through lower assignment layers

## Business rule

- A Partial Experiment may leave one or more component slots empty.
- Empty component slots are resolved from the next applicable lower assignment layer.
- A Zero Component is not an empty slot.
- A selected Zero Component intentionally sets that component value to zero.
- Lower assignment layers must not fill a component slot that was explicitly set to a Zero
  Component.

## Starting point

- A customer belongs to the Control group of a Partial Standard Experiment.
- The Partial Standard Experiment sits above other applicable assignments in the assignment
  hierarchy.
- Lower assignment layers are available to provide values for component slots that the experiment
  leaves empty.

## Resolution matrix

- DPS resolves the final configuration for the customer in the experiment Control group.
- Each row describes one component slot and the expected final resolution for that slot.

| Case                   | Partial Experiment          | Experiment slot                  | Lower assignment input                                      | Expected final resolution                             |
| ---------------------- | --------------------------- | -------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------- |
| Empty Delivery Fee     | "Partial DF Test"           | Delivery Fee is empty            | Automatic Scheme Assignment provides "ASA DF"               | Delivery Fee uses component "ASA DF"                  |
| Empty Fleet Delay      | "Partial DF Test"           | Fleet Delay Fee is empty         | Component Override provides "Override Fleet Delay"          | Fleet Delay Fee uses component "Override Fleet Delay" |
| Explicit Priority zero | "Partial Priority Fee Test" | Priority Fee uses Zero Component | Lower assignment provides a non-zero Priority Fee component | Priority Fee remains value "0"                        |

## Expected outcome

- Every component slot left empty by the Partial Experiment is filled by the next applicable lower
  assignment.
- The Delivery Fee slot in "Partial DF Test" is filled by the lower Automatic Scheme Assignment.
- The Fleet Delay Fee slot in "Partial DF Test" is filled by the lower Component Override.
- The Priority Fee slot in "Partial Priority Fee Test" is not filled by the lower assignment.
- The final configuration preserves the explicit Zero Component as Priority Fee value "0".
