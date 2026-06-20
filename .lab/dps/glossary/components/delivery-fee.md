# Delivery Fee

Fee paid by the customer for delivery.

Aliases: Delivery Fee, DF, delivery cost, Delivery Fee component

## Meaning

Delivery Fee is one of the two base components in DPS. It defines what the customer pays for
delivery before other discounts, surcharges, incentives, or add-on components are considered.

Delivery Fee can be flat or distance based. The manual recommends distance-based configuration for
many pricing cases because it can better reflect the distance between customer and vendor.

## Relationships

- Kind of [Base Component](../core/base-component.md): Delivery Fee is one of the core pricing
  values DPS usually resolves for an order.
- Has variant [Distance Based Delivery Fee](distance-based-delivery-fee.md): a Delivery Fee that
  changes by distance or travel time.
- Compared with [Standard Fee](../pricing-logic/standard-fee.md): the non-incentivized Delivery Fee
  used to show discounts.
- Adjusted by [Basket Value Discount](basket-value-discount.md): basket thresholds can reduce the
  Delivery Fee.
- Adjusted by [Campaign](../assignments/campaign.md): campaigns often use Delivery Fee discounts as
  incentives.
- Adjusted by [Subscription](../assignments/subscription.md): subscription benefits often reduce or
  remove Delivery Fee for subscribed customers.

## Spec-writing notes

- Say whether the expected value is the final Delivery Fee the customer pays or the non-discounted
  fee used for comparison.
- If distance matters, specify the distance or travel time tier.
