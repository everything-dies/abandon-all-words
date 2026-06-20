# Experiment Variant

One pricing option shown to a group of participants in an experiment.

Aliases: Variant, Control, Variation, original variant, experiment arm

## Meaning

Experiments compare variants. A control is the comparison group, and variations are alternative
pricing setups. Users who do not participate in the experiment receive the original variant, which
comes from lower-ranked assignments.

Participant share determines how much traffic enters the experiment, and the share is split across
control and variations.

## Related concepts

- [Experiment](experiment.md): contains control and variation groups.
- [Original Variant](experiment-variant.md): the pricing seen by non-participants.
- [Multi-Armed Bandit](multi-armed-bandit.md): can change variant shares over time.
- [Partial Experiment](partial-experiment.md): variants may leave some components empty.

## Spec-writing notes

- Name whether the customer is in control, variation, or original.
- If participant share matters, include the expected group distribution.
