# Delivery Type

The fulfillment mode for an order.

Aliases: Delivery Type, Platform Delivery, Vendor Delivery, Pickup, Partner Delivery, Dine In,
Dynamic Pickup

## Meaning

Delivery Type describes how the order is fulfilled. The DPS Validator includes Delivery Type as an
optional order detail, and vendor filters can include or exclude vendors by delivery type.

Examples shown in the manual include Vendor Delivery, Pickup, Platform Delivery, Partner Delivery,
Dine In, and Dynamic Pickup.

## Relationships

- Related to [DPS Validator](../validation/dps-validator.md): can simulate pricing with a selected
  delivery type.
- Related to [Vendor Group Filter](../pricing-logic/vendor-group-filter.md): can target vendors by
  delivery type.
- Related to [Order Details](../validation/order-details.md): delivery type is part of the customer
  order context.

## Spec-writing notes

- Include delivery type when the expected pricing behavior depends on fulfillment mode.
- If delivery type is irrelevant, leave it unspecified rather than inventing one.
