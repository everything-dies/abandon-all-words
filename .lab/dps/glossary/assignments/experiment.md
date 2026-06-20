# Experiment

A DPS setup used to test the impact of pricing variants on business outcomes.

Aliases: Experiment, pricing experiment, DPS experiment

## Meaning

Experiments let users compare pricing setups. DPS supports A/B/n experiments, Switchback tests,
Multi-Armed Bandit tests, Standard Experiments, and Incentive Experiments.

Experiments can define control and variation groups. The original variant is shown to users who do
not participate in the experiment.

## Relationships

- Has variant [Standard Experiment](standard-experiment.md): tests pricing schemes or components.
- Has variant [Incentive Experiment](incentive-experiment.md): tests incentive setups.
- Contains [Variant](experiment-variant.md): a control or variation a customer may receive.
- Can combine with [Concurrent Experiment](concurrent-experiment.md): multiple experiments can run
  together when they do not conflict.

## Spec-writing notes

- Include the experiment type, component under test, target group, participant share, and expected
  variant result.
- If non-participants matter, mention the original variant.
