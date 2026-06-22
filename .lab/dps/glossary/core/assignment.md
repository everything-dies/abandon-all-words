# Assignment

A DPS configuration that applies pricing components to vendors, customers, times, locations, or
other conditions.

Aliases: assignment, assignment name, scheme assignment, pricing assignment

## Meaning

Assignments are how DPS decides where and when pricing configurations apply. An assignment can
connect components to vendors, limit them to specific times or locations, or make them part of a
campaign, subscription, experiment, override, or fallback.

Several assignments can be relevant to the same order. DPS then uses the assignment hierarchy to
decide which components appear in the final configuration.

## Relationships

- Has variant [Automatic Scheme Assignment](../assignments/automatic-scheme-assignment.md): the
  default assignment type for vendor pricing.
- Has variant [Campaign](../assignments/campaign.md): a temporary assignment used for incentives.
- Has variant [Subscription](../assignments/subscription.md): an assignment for subscriber benefits.
- Has variant [Experiment](../assignments/experiment.md): an assignment used to test pricing
  variants.
- Resolved by [Assignment Hierarchy](assignment-hierarchy.md): the priority order across assignment
  types.

## Spec-writing notes

- Name the assignment type when it matters.
- If the expected result depends on priority, say which assignment should win or which component
  should come from which assignment.
