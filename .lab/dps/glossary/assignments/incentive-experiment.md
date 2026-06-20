# Incentive Experiment

An experiment used to test incentive setups.

Aliases: Incentive Experiment, HVA experiment, incentive test

## Meaning

Incentive Experiments test the impact of different incentive setups. Control and variation groups
can be marked as incentive variants. Only marked incentive variants return strikethrough prices for
incentives.

If an Incentive Experiment and a Standard Experiment affect different components, both can
contribute to the final configuration. If they affect the same component, the result needs careful
interpretation.

## Relationships

- Related to [Incentive](../pricing-logic/incentive.md): the behavior being tested.
- Related to [Standard Fee](../pricing-logic/standard-fee.md): used to show incentive discount
  amounts.
- Related to [Standard Experiment](standard-experiment.md): can run in parallel when components do
  not conflict.
- Related to [Assignment Hierarchy](../core/assignment-hierarchy.md): incentive experiments have
  high priority.

## Spec-writing notes

- Say which variants are marked as incentives.
- If another experiment is running, say whether they target the same component or different
  components.
