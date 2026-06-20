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

## Relationships

- Related to [Campaign](campaign.md): Meal For One behaves like a special campaign offer.
- Adjusts [Delivery Fee](../components/delivery-fee.md): Delivery Fee is one of the main components
  affected by Meal For One.
- Adjusts [Service Fee](../components/service-fee.md): Service Fee can be changed by Meal For One
  behavior.
- Adjusts [Minimum Order Value](../components/minimum-order-value.md): Minimum Order Value can be
  changed by Meal For One behavior.
- Related to [Assignment Hierarchy](../core/assignment-hierarchy.md): Meal For One has a high
  position and special override behavior.

## Spec-writing notes

- Include whether the order is a Meal For One case.
- Say which of Delivery Fee, Service Fee, and Minimum Order Value should be changed.
