# Meal For One

A food campaign offer for one-person meals with lowered Delivery Fee, Service Fee, and Minimum Order
Value.

Aliases: MFO, M41, Meal For One, Meal for One

## Meaning

Meal For One is an affordability offer for the Food vertical. It reduces friction for low-basket
customers by making a complete one-person meal easier to order.

The manual describes Meal For One as having special priority behavior: it can override other
assignments for Delivery Fee, Service Fee, and Minimum Order Value, including Subscription and HVA
assignment behavior.

## Related concepts

- [Campaign](campaign.md): Meal For One behaves like a special campaign offer.
- [Delivery Fee](../components/delivery-fee.md), [Service Fee](../components/service-fee.md),
  [Minimum Order Value](../components/minimum-order-value.md): the main components affected.
- [Assignment Hierarchy](../core/assignment-hierarchy.md): Meal For One has a high position and
  special override behavior.

## Spec-writing notes

- Include whether the order is a Meal For One case.
- Say which of Delivery Fee, Service Fee, and Minimum Order Value should be changed.
