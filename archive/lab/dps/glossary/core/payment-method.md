# Payment Method

The way a customer chooses to pay for an order.

Aliases: Payment Method, payment option, Cash on Delivery, COD

## Meaning

Payment Method can affect pricing when DPS has a payment-specific fee. The manual describes Cash on
Delivery as the payment method currently connected to Payment Method Fee behavior.

Payment Method is part of the checkout context, not a vendor or customer segment by itself.

## Relationships

- Related to [Payment Method Fee](../components/payment-method-fee.md): the fee applied for a
  selected payment method.
- Related to [DPS Validator](../validation/dps-validator.md): can show whether a
  payment-method-related fee applies.
- Related to [Order Details](../validation/order-details.md): payment method may be part of the
  order context in a scenario.

## Spec-writing notes

- State the selected payment method when a fee depends on it.
- If Cash on Delivery matters, say "Cash on Delivery" rather than only "cash".
