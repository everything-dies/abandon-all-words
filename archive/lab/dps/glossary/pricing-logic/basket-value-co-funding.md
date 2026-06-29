# Basket-Value Co-funding

A co-funding setup where funding can depend on basket value thresholds.

Aliases: Basket-Value Co-funding, basket-based co-funding, basket co-funding

## Meaning

Basket-Value Co-funding extends regular co-funding by using basket value as an extra dimension. It
can help control vendor funding, encourage higher basket values, and improve profitability.

The manual describes this as a specialized capability in the HungerStation context, with
basket-based co-funding available and distance-based co-funding planned for the future.

## Relationships

- Related to [Co-funding](co-funding.md): the general funding split concept.
- Related to [Basket Value](../components/basket-value.md): determines which funding threshold
  applies.
- Applies to [Campaign](../assignments/campaign.md): campaigns can be targeted by basket-value
  co-funding.
- Applies to [Subscription](../assignments/subscription.md): subscriptions can be targeted by
  basket-value co-funding.
- Applies to [Incentive Experiment](../assignments/incentive-experiment.md): incentive experiments
  can be targeted by basket-value co-funding.

## Spec-writing notes

- Include the basket value range and the expected funding amount.
- If date ranges or vendor IDs matter, include them in business terms.
