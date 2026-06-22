# Final Configuration

The resolved pricing result after DPS combines all applicable assignments and components.

Aliases: Final Configuration, final assignment, resolved pricing, final pricing result, final
pricing configuration

## Meaning

Final Configuration is the result the customer or validator sees after DPS applies assignment
hierarchy, component priority, conditions, and fallbacks.

Different components in the final configuration may come from different assignments. For example,
Delivery Fee could come from a campaign, Service Fee from a subscription or override, and Minimum
Order Value from ASA.

## Relationships

- Resolved by [Assignment Hierarchy](../core/assignment-hierarchy.md): hierarchy decides which
  assignment can supply each component.
- Filled by [Partial Experiment](../assignments/partial-experiment.md): partial experiments can
  leave some components to be filled from lower layers.
- Shown in [DPS Validator](dps-validator.md): the validator shows final fees and their source
  assignments.

## Spec-writing notes

- When multiple assignments are active, specify the expected source for each important component.
- Avoid assuming the whole result comes from a single assignment.
