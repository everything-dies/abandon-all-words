# DPS Validator

The Validate view that simulates pricing for a specific customer and order.

Aliases: Validator, DPS Validator, pricing simulator, customer price simulation

## Meaning

DPS Validator simulates real-world pricing by combining customer details, subscription status,
vendor, basket value, delivery type, scheduled delivery time, and optional conditions.

The output shows applied fees and the assignments that produced them. It can also provide JSON
details for deeper inspection.

## Related concepts

- [Customer](../core/customer.md): provides location, ID, subscription, and attributes.
- [Vendor](../core/vendor.md): the order is placed with this vendor.
- [Basket Value](../components/basket-value.md): affects MOV, basket deals, and some funding
  behavior.
- [Final Configuration](final-configuration.md): the resolved fees and source assignments.

## Spec-writing notes

- Include customer longitude and latitude, vendor, basket value, and delivery type when relevant.
- Say whether the customer is a subscriber.
- If a special condition such as Meal For One applies, name it explicitly.
