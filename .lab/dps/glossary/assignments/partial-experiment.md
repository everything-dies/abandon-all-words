# Partial Experiment

An experiment where some components are left empty and filled from lower-priority assignments.

Aliases: Partial Experiment, partial setup, empty component experiment

## Meaning

Partial Experiments allow DPS users to test only selected components while leaving other components
to come from lower layers such as overrides, ASA, or Country Fallback.

This gives flexibility, but it also means changes in lower layers can affect the experiment while it
is active.

## Relationships

- Related to [Assignment Hierarchy](../core/assignment-hierarchy.md): supplies missing components
  from lower assignments.
- Related to [Final Configuration](../validation/final-configuration.md): shows the combined result.
- Related to [Zero Component](../pricing-logic/zero-component.md): sometimes used when a component
  should be explicitly excluded.

## Spec-writing notes

- Say which components are intentionally left empty.
- If a component should not appear at all, clarify whether zero is acceptable or whether the
  customer-facing option should be hidden.
