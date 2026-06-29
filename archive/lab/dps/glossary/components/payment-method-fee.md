# Payment Method Fee

A surcharge based on the payment method chosen during checkout.

Aliases: Payment Method Fee, Cash on Delivery fee, COD fee, payment surcharge

## Meaning

Payment Method Fee is an add-on component. The manual describes it as currently used for Cash on
Delivery, where the customer pays an absolute surcharge for that payment option.

It applies only when the relevant payment method is selected.

## Relationships

- Related to [Cash on Delivery](../core/payment-method.md): the payment method described in the
  manual.
- Related to [Component Override](../assignments/component-override.md): a Payment Method Fee
  override can apply to selected vendors.
- Related to [DPS Validator](../validation/dps-validator.md): can show when a payment-method
  override affects the result.

## Spec-writing notes

- Include the selected payment method.
- Say whether the fee should appear immediately, only after payment selection, or in the final fee
  breakdown.
