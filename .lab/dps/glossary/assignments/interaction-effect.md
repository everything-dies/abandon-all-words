# Interaction Effect

The combined impact of two or more experiments or pricing changes when they happen together.

Aliases: Interaction Effect, combined effect, experiment interaction

## Meaning

An interaction effect happens when two pricing changes look acceptable separately but behave
differently when combined. The manual gives an example where one experiment increases Delivery Fee
and another increases Service Fee. Each change may appear acceptable alone, but together they may
harm conversion.

DPS can prevent some technical conflicts, but it does not automatically analyze every business
interaction effect.

## Relationships

- Related to [Concurrent Experiment](concurrent-experiment.md): allows experiments to run together
  in selected cases.
- Related to [Delivery Fee](../components/delivery-fee.md): one component that may interact with
  other pricing changes.
- Related to [Service Fee](../components/service-fee.md): another component that may interact with
  Delivery Fee changes.
- Related to [Experiment Objective](experiment-objective.md): the metric used to evaluate whether
  changes are acceptable.

## Spec-writing notes

- If the scenario involves multiple active experiments, describe the combined customer price.
- If interaction risk matters, say which business metric should be watched.
