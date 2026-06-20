# Standard Experiment

An experiment used to test pricing schemes or components.

Aliases: Standard Experiment, standard pricing experiment, A/B test

## Meaning

Standard Experiments allow DPS users to test the impact of pricing changes on key metrics. They can
target zones, parent verticals, vendors, customer locations, and time recurrence.

In the hierarchy, Standard Experiments sit above Component Override and ASA, but below several
incentive-related assignment types.

## Related concepts

- [Experiment](experiment.md): the broader testing concept.
- [Incentive Experiment](incentive-experiment.md): a different experiment type for incentives.
- [Assignment Hierarchy](../core/assignment-hierarchy.md): determines whether another assignment
  supersedes the experiment.
- [Partial Experiment](partial-experiment.md): can leave components empty and inherit from lower
  layers.

## Spec-writing notes

- State which component is being tested.
- Include the control and variation expectations separately.
