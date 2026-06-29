# Exclusion Component

A campaign or subscription setting that prevents a lower-level add-on from being applied.

Aliases: Exclusion Component, exclude Basket Value, exclude Long Distance Fee, exclusion

## Meaning

An Exclusion Component is used when a higher-priority assignment should prevent a lower-priority
component from modifying the final result.

The manual specifically mentions excluding Basket Value and Long Distance Fee. This is useful when a
campaign sets a low or zero Delivery Fee and should not be changed by a lower-level Basket Value
Discount or Long Distance Fee.

## Relationships

- Related to [Campaign](../assignments/campaign.md): can use exclusion components.
- Related to [Subscription](../assignments/subscription.md): can also use Long Distance Fee
  exclusion.
- Related to [Basket Value Discount](../components/basket-value-discount.md): may be excluded so it
  does not modify a campaign Delivery Fee.
- Related to [Long Distance Fee](../components/long-distance-fee.md): may be excluded from incentive
  constructs.

## Spec-writing notes

- Say exactly which component should be excluded.
- Include the reason when it matters, such as keeping a campaign Delivery Fee unchanged.
