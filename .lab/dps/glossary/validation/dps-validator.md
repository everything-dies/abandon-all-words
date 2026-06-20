# DPS Validator

The Validate view that simulates pricing for a specific customer and order.

Aliases: Validator, DPS Validator, pricing simulator, customer price simulation

## Meaning

DPS Validator simulates real-world pricing by combining customer details, subscription status,
vendor, basket value, delivery type, scheduled delivery time, and optional conditions.

The output shows applied fees and the assignments that produced them. It can also provide JSON
details for deeper inspection.

## Relationships

- Requires [Customer](../core/customer.md): customer context provides location, ID, subscription,
  and attributes.
- Requires [Vendor](../core/vendor.md): the simulated order is placed with this vendor.
- Requires [Basket Value](../components/basket-value.md): basket amount affects MOV, basket deals,
  and some funding behavior.
- Shows [Final Configuration](final-configuration.md): the validator displays resolved fees and
  source assignments.

## Spec-writing notes

- Include customer longitude and latitude, vendor, basket value, and delivery type when relevant.
- Say whether the customer is a subscriber.
- If a special condition such as Meal For One applies, name it explicitly.
