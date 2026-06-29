# Basket Value

The value of the customer's basket used by DPS to decide whether certain rules apply.

Aliases: basket value, BV, order value, basket amount

## Meaning

Basket Value is the amount the customer has in their basket. DPS uses it for Minimum Order Value
checks, Small Order Fee behavior, basket-value-based delivery deals, and some co-funding rules.

Basket Value is important because some pricing rules are intended to encourage customers to build
larger baskets.

## Relationships

- Related to [Minimum Order Value](minimum-order-value.md): compares against Basket Value.
- Related to [Basket Value Discount](basket-value-discount.md): can reduce Delivery Fee when Basket
  Value reaches a threshold.
- Related to [Basket-Value Co-funding](../pricing-logic/basket-value-co-funding.md): can change
  funding based on basket thresholds.

## Spec-writing notes

- Include the basket amount in scenarios about MOV, Small Order Fee, or Basket Value Discount.
- If the basket is exactly on a threshold, say whether the threshold is inclusive.
