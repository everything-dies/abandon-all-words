# Priority Fee

An extra fee a customer can pay to receive an order sooner.

Aliases: Priority Fee, priority delivery fee, priority option

## Meaning

Priority Fee is an add-on component. When it applies, the order is moved higher in the vendor's
priority list and the customer may receive a shorter delivery time.

The manual describes Priority Fee as calculated from Distance Based Delivery Fee before discount
plus Fleet Delay, with optional minimum and maximum values.

## Relationships

- Related to [Delivery Fee](delivery-fee.md): part of the Priority Fee calculation.
- Related to [Fleet Delay Fee](fleet-delay-fee.md): can be part of the Priority Fee calculation.
- Related to [Partial Experiment](../assignments/partial-experiment.md): a zero Priority Fee may
  still appear as a visible priority option depending on customer communication.

## Spec-writing notes

- If the scenario expects the priority option to be unavailable, do not only say "Priority Fee is
  0"; say whether the option should be hidden.
- Include minimum and maximum limits when they affect the fee.
