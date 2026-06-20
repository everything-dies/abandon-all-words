# Constrain Setup Intents With Setup Relations

**Setup Intents** will use a constrained **Setup Relation** vocabulary instead of arbitrary setup verbs or domain commands. The target text can remain proprietary and source-backed, but the relation must fit a schema-defined shape such as absence, presence, containment, equality, count, emptiness, or loading from a source.

## Consequences

Human specs can describe domain setup like "No Delivery Fee components" or "Price schemes containing this file" without the normalizer inventing project-specific commands. Consumers remain responsible for mapping the source-backed target and value to concrete setup behavior.
