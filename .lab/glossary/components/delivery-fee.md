# Delivery Fee

Fee paid by the customer for delivery.

Aliases: Delivery Fee, DF, delivery cost, Delivery Fee component

## Meaning

Delivery Fee is one of the two base components in DPS. It defines what the customer pays for
delivery before other discounts, surcharges, incentives, or add-on components are considered.

Delivery Fee can be flat or distance based. The manual recommends distance-based configuration for
many pricing cases because it can better reflect the distance between customer and vendor.

## Related concepts

- [Distance Based Delivery Fee](distance-based-delivery-fee.md): a Delivery Fee that changes by
  distance or travel time.
- [Standard Fee](../pricing-logic/standard-fee.md): the non-incentivized Delivery Fee used to show
  discounts.
- [Basket Value Discount](basket-value-discount.md): can reduce the Delivery Fee when basket
  thresholds are reached.
- [Campaign](../assignments/campaign.md) and [Subscription](../assignments/subscription.md): often
  use Delivery Fee discounts as incentives.

## Spec-writing notes

- Say whether the expected value is the final Delivery Fee the customer pays or the non-discounted
  fee used for comparison.
- If distance matters, specify the distance or travel time tier.
