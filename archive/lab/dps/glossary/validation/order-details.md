# Order Details

The order context used by DPS to simulate or calculate pricing.

Aliases: Order Details, order context, order inputs

## Meaning

Order Details describe the order being priced. In the DPS Validator, this includes vendor, basket
value, delivery type, scheduled delivery time, and optional conditions.

Order Details work together with Customer Details to determine the final pricing result.

## Relationships

- Related to [DPS Validator](dps-validator.md): uses order details as inputs.
- Related to [Vendor](../core/vendor.md): the order is placed with this vendor.
- Related to [Basket Value](../components/basket-value.md): the order amount.
- Related to [Delivery Type](../core/delivery-type.md): the fulfillment mode.
- Related to [Customer Location](customer-location.md): combines with vendor and order context.

## Spec-writing notes

- Include every order detail that could affect the expected fee.
- If a field is irrelevant, leave it out rather than adding arbitrary data.
