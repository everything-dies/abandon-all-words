# Partial Experiment fallback authoring styles

This file compares Markdown-native ways to author the same DPS behavior currently represented in
`assignments/experiments/partial-experiment-fallback.spec.md`.

These examples are not executable source yet. They are pressure cases for AAW's authoring API,
surface analysis, intent normalization, dependency graph, and visitor ergonomics.

## Candidate A: Sectioned Product Rule

This is the most readable default for non-technical maintainers. It keeps each atomic statement as a
list item, while headings explain the role of each group without requiring Gherkin keywords.

### Prototype

#### Business rule

- A Partial Experiment may leave some component slots empty.
- Empty component slots are resolved from the next applicable lower assignment layer.
- A Zero Component is not an empty slot.
- A selected Zero Component intentionally sets that component value to zero.
- Lower assignment layers must not fill a slot that was explicitly set to a Zero Component.

#### Case: empty component slots fall through

##### Starting point

- Partial Standard Experiment "Partial DF Test" is active.
- In the Control variant, Delivery Fee has no selected component.
- A lower Automatic Scheme Assignment provides Delivery Fee component "ASA DF".
- A lower Component Override provides Fleet Delay component "Override Fleet Delay".

##### Resolution

- DPS resolves the final configuration for a customer in the experiment Control group.

##### Expected result

- The Control variant uses Delivery Fee component "ASA DF".
- The Control variant uses Fleet Delay component "Override Fleet Delay".
- Every component slot left empty by the Partial Experiment is filled by the next applicable lower
  assignment.

#### Case: explicit zero does not fall through

##### Starting point

- Partial Standard Experiment "Partial Priority Fee Test" is active.
- In the Control variant, Priority Fee uses a Zero Component.
- A lower assignment provides a non-zero Priority Fee component.

##### Resolution

- DPS resolves the final configuration for a customer in the experiment Control group.

##### Expected result

- The Control variant uses Priority Fee value "0".
- The lower Priority Fee component does not fill the Priority Fee slot.

## Candidate B: Decision Table

This style is stronger when the business rule is a matrix of cases. It is compact, but requires the
parser to understand row identity, column roles, and implied assertions.

### Prototype

#### Business rule

- Partial Experiment resolution depends on whether a component slot is empty or intentionally set.
- Empty slots fall through to lower assignment layers.
- Explicit Zero Components block fallthrough for that slot.

#### Resolution examples

| Case                   | Experiment slot    | Lower assignment input          | Expected resolved value                      | Why it matters                          |
| ---------------------- | ------------------ | ------------------------------- | -------------------------------------------- | --------------------------------------- |
| Empty Delivery Fee     | No Delivery Fee    | Automatic Scheme Assignment     | Delivery Fee component "ASA DF"              | Empty slots are filled from lower rule  |
| Empty Fleet Delay      | No Fleet Delay Fee | Component Override              | Fleet Delay component "Override Fleet Delay" | Empty slots can be filled per component |
| Explicit Priority zero | Zero Component     | Non-zero Priority Fee component | Priority Fee value "0"                       | Explicit zero is not empty              |

#### Required checks

- Resolve the final configuration for a customer in each experiment Control group.
- Confirm that each expected resolved value comes from the stated source.
- Confirm that lower assignments only fill empty slots.
- Confirm that lower assignments do not replace explicitly selected Zero Components.

## Candidate C: Narrative With Extracted Checks

This style is closest to how a product person might explain the rule in prose. It is valuable
because it stresses paragraph analysis and candidate dependency edges, but it should probably be
paired with extracted checks for reviewability.

### Prototype

When a customer belongs to the Control group of a Partial Standard Experiment, DPS should resolve
the final configuration by combining the experiment with lower assignment layers. If the experiment
leaves Delivery Fee empty, the next applicable Automatic Scheme Assignment can provide that Delivery
Fee. If another component slot is also empty, a lower Component Override can provide that component
independently.

An explicit Zero Component means something different. If the experiment selects a Zero Component for
Priority Fee, DPS should treat Priority Fee as intentionally set to zero. A lower non-zero Priority
Fee component must not fill that slot, because the slot is not empty.

#### Facts to resolve

- Partial Standard Experiment "Partial DF Test" is active for the customer.
- The Control variant has no Delivery Fee component.
- A lower Automatic Scheme Assignment provides Delivery Fee component "ASA DF".
- A lower Component Override provides Fleet Delay component "Override Fleet Delay".
- Partial Standard Experiment "Partial Priority Fee Test" is active for a comparable customer.
- The Control variant selects a Zero Component for Priority Fee.
- A lower assignment provides a non-zero Priority Fee component.

#### Checks to preserve

- Resolving "Partial DF Test" for a Control customer uses Delivery Fee component "ASA DF".
- Resolving "Partial DF Test" for a Control customer uses Fleet Delay component "Override Fleet
  Delay".
- Every component slot left empty by the Partial Experiment is filled by the next applicable lower
  assignment.
- Resolving "Partial Priority Fee Test" for a Control customer uses Priority Fee value "0".
- The lower Priority Fee component does not fill the Priority Fee slot.

## First take

Candidate A and Candidate B should both be first-class authoring styles.

Candidate A gives authors a natural document shape, keeps source anchors stable, and gives the
interpreter clear section context without forcing Gherkin. It is the better shape for journeys,
setup, business rules, expected outcomes, and relationship assertions.

Candidate B is the better shape for matrix-heavy rules, especially pricing thresholds, CSV rows,
experiment variants, assignment precedence, and compact examples where repeating the same sentence
shape would make the spec harder to maintain.

The two shapes should also compose. A spec may define the business rule and starting point with
sectioned bullets, then use a decision table for variants or expected resolved values.

Candidate C should remain valid prose, but it needs stronger deterministic extraction and
classification, Candidate Dependency Edges, diagnostics, review locks, and extracted checks before
it becomes a safe default for executable specs. Optional LLM Advisory can suggest candidates, but it
should not be the authority that makes prose executable.
