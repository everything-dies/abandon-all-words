# Co-funding

The split of discount funding between platform and vendor.

Aliases: Co-funding, vendor funding, platform funding, funding share

## Meaning

Co-funding lets DPS decide how a discount is paid for. A campaign or subscription can be fully
platform-funded, fully vendor-funded, or shared between platform and vendor.

The manual describes percentage-based co-funding, where funding is split by share, and absolute
co-funding, where vendor funding is capped at a configured amount.

## Relationships

- Related to [Discount](discount.md): the amount being funded.
- Related to [Standard Fee](standard-fee.md): helps calculate the funding amount for Delivery Fee
  discounts.
- Applies to [Campaign](../assignments/campaign.md): campaigns can use co-funding.
- Applies to [Subscription](../assignments/subscription.md): subscriptions can use co-funding.
- Related to [Basket-Value Co-funding](basket-value-co-funding.md): a specialized funding behavior
  in some contexts.

## Spec-writing notes

- Include the discount amount and funding split.
- If a cap exists, specify whether the cap is reached.
