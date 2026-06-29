# Zero Component

A component intentionally configured with value zero.

Aliases: Zero Component, zero value component, 0 component

## Meaning

A Zero Component is sometimes used when a component should be explicitly set to zero rather than
left empty. The manual mentions this in Partial Experiments, where there is no explicit way to
exclude a component.

Setting a component to zero can still communicate that component to customer-facing systems. For
example, a Priority Fee of zero may still make the priority option visible as a zero-cost option.

## Relationships

- Related to [Partial Experiment](../assignments/partial-experiment.md): may use zero components
  when exclusion is needed.
- Related to [Component](../core/component.md): the pricing piece being set to zero.
- Related to [Final Configuration](../validation/final-configuration.md): may still show the
  component even when its value is zero.

## Spec-writing notes

- Distinguish "empty", "not applied", "hidden", and "shown as zero".
- If the customer-facing option should disappear, say that explicitly.
