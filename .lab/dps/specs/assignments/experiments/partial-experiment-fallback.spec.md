# Resolve a Partial Experiment through lower assignment layers

- Given a Partial Standard Experiment named "Partial DF Test" is active.
- And the Control variant has no Delivery Fee component.
- And an Automatic Scheme Assignment lower in the hierarchy provides Delivery Fee component "ASA
  DF".
- And a Component Override lower in the hierarchy provides Fleet Delay component "Override Fleet
  Delay".
- When DPS resolves the final configuration for a customer in the experiment Control group.
- Then the Control variant uses Delivery Fee component "ASA DF".
- And the Control variant uses Fleet Delay component "Override Fleet Delay".
- And every component left empty by the Partial Experiment is filled by the next applicable lower
  assignment.

## Explicit Zero Component Case

- Given a Partial Standard Experiment named "Partial Priority Fee Test" is active.
- And the Control variant selects a Zero Component for Priority Fee.
- And a lower assignment provides a non-zero Priority Fee component.
- When DPS resolves the final configuration for a customer in the experiment Control group.
- Then the Control variant uses Priority Fee value "0".
- And the lower Priority Fee component does not fill the Priority Fee slot.
