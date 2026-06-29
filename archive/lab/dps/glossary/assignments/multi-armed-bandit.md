# Multi-Armed Bandit

An experiment mode that shifts participant shares toward better-performing variants over time.

Aliases: MAB, Multi-Armed Bandit, bandit experiment

## Meaning

Multi-Armed Bandit experiments explore different pricing variants and gradually allocate more
traffic to variants that perform better against the selected objective.

The manual describes objectives such as profit, orders, or other target metrics. The selected
experiment objective is important because it determines how participant shares are updated.

## Relationships

- Related to [Experiment](experiment.md): MAB is one experiment mode.
- Related to [Variant](experiment-variant.md): the options whose performance is compared.
- Related to [Experiment Objective](experiment-objective.md): the business metric the bandit
  optimizes.

## Spec-writing notes

- Include the objective being optimized.
- Avoid expecting a fixed participant split after the bandit starts changing shares.
