# Minimum Order Value

The minimum basket amount required before an order can be placed.

Aliases: MOV, Minimum Order Value, minimum basket value, order minimum

## Meaning

Minimum Order Value is one of the two base components in DPS. It defines the basket value a customer
must reach to complete an order.

DPS supports several MOV patterns, including flat MOV, distance-based MOV, fleet-delay-based MOV,
and Small Order Fee behavior.

## Relationships

- Related to [Distance Based Minimum Order Value](distance-based-minimum-order-value.md): MOV that
  changes by distance or travel time.
- Related to [Small Order Fee](small-order-fee.md): lets some customers order below MOV by paying an
  extra fee.
- Related to [Basket Value](basket-value.md): the basket amount compared against MOV.
- Adjusted by [Campaign](../assignments/campaign.md): campaigns can temporarily lower MOV as part of
  an affordability offer.
- Adjusted by [Meal For One](../assignments/meal-for-one.md): Meal For One can temporarily lower MOV
  for eligible orders.

## Spec-writing notes

- Include the basket value and the expected MOV.
- If ordering below MOV should still be possible, specify whether Small Order Fee is expected.
