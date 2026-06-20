# Assignment Hierarchy

The priority order DPS uses when more than one assignment could apply.

Aliases: hierarchy, DPS hierarchy, scheme assignment hierarchy, priority hierarchy

## Meaning

DPS ranks assignment types. Components from higher-ranked assignments generally supersede components
from lower-ranked assignments. If a component is empty in a higher-ranked assignment, DPS may take
that component from a lower-ranked assignment. If no lower-ranked assignment provides it, the
component remains empty.

The priority order described in the manual is:

1. HVA Experiments
2. HVA Assignments
3. Subscriptions
4. Meal For One
5. Incentive Experiments with incentive flag
6. Incentives Override
7. Campaigns
8. Switchback Experiments
9. Standard Experiments
10. Component Override
11. Automatic Scheme Assignment
12. Country Fallback

## Related concepts

- [Final Configuration](../validation/final-configuration.md): the resolved pricing result after
  hierarchy is applied.
- [Partial Experiment](../assignments/partial-experiment.md): relies on lower layers when components
  are left empty.
- [Component Override](../assignments/component-override.md): replaces specific components lower in
  the hierarchy than most incentives but above ASA.

## Spec-writing notes

- When multiple configurations exist, specify the expected source of each important component.
- Do not assume one assignment wins the whole order. Different components can come from different
  assignments.
