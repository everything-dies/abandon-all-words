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

## Related concepts

- [Incentive](../pricing-logic/incentive.md): the behavior being tested.
- [Standard Fee](../pricing-logic/standard-fee.md): used to show incentive discount amounts.
- [Standard Experiment](standard-experiment.md): can run in parallel when components do not
  conflict.
- [Assignment Hierarchy](../core/assignment-hierarchy.md): incentive experiments have high priority.

## Spec-writing notes

- Say which variants are marked as incentives.
- If another experiment is running, say whether they target the same component or different
  components.
