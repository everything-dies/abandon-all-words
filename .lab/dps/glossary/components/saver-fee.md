# Saver Fee

A lower-cost delivery option for customers who prefer cheaper, non-urgent delivery.

Aliases: Saver Fee, Saver Delivery Fee, saver option

## Meaning

Saver Fee is an add-on component. It offers a cost-effective delivery option for customers willing
to wait longer or not use urgent delivery.

The manual describes Saver Fee as calculated as a percentage of Distance Based Delivery Fee before
discount, with optional minimum and maximum values.

## Relationships

- Related to [Delivery Fee](delivery-fee.md): the fee Saver Fee is based on.
- Related to [Priority Fee](priority-fee.md): the opposite kind of customer choice, focused on speed
  rather than lower price.
- Related to [Assignment](../core/assignment.md): determines when the saver option is available.

## Spec-writing notes

- Say whether the saver option should be visible, selected, or unavailable.
- If the expected behavior depends on a percentage, include the base Delivery Fee and cap values.
