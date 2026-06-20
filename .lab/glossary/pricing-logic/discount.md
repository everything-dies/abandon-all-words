# Discount

The amount by which the customer-facing price is reduced.

Aliases: discount, price reduction, delivery discount

## Meaning

In DPS, discount behavior depends on the assignment and component that applies. For Delivery Fee
incentives, the discount is commonly understood as the difference between the Standard Fee and the
final Delivery Fee paid by the customer.

Not every lower fee is treated as a discount. Normal pricing decisions such as distance-based fees,
basket-based fees, or surge pricing are not automatically incentives.

## Related concepts

- [Incentive](incentive.md): the business reason for many discounts.
- [Standard Fee](standard-fee.md): often used to calculate visible Delivery Fee discounts.
- [Co-funding](co-funding.md): divides the funding responsibility for a discount.
- [Campaign](../assignments/campaign.md) and [Subscription](../assignments/subscription.md): common
  sources of discounts.

## Spec-writing notes

- Say whether the discount should be visible to the customer.
- Include both the before and after fee when the expected discount amount matters.
