# Final Configuration

The resolved pricing result after DPS combines all applicable assignments and components.

Aliases: Final Configuration, final assignment, resolved pricing, final pricing result

## Meaning

Final Configuration is the result the customer or validator sees after DPS applies assignment
hierarchy, component priority, conditions, and fallbacks.

Different components in the final configuration may come from different assignments. For example,
Delivery Fee could come from a campaign, Service Fee from a subscription or override, and Minimum
Order Value from ASA.

## Related concepts

- [Assignment Hierarchy](../core/assignment-hierarchy.md): decides which assignment can supply each
  component.
- [Partial Experiment](../assignments/partial-experiment.md): leaves some components to be filled
  from lower layers.
- [DPS Validator](dps-validator.md): shows final fees and their source assignments.

## Spec-writing notes

- When multiple assignments are active, specify the expected source for each important component.
- Avoid assuming the whole result comes from a single assignment.
