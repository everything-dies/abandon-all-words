# Standard Fee

The non-incentivized Delivery Fee that would have been charged without an incentive.

Aliases: Standard Fee, Std Fee, non-discounted fee, strikethrough fee

## Meaning

Standard Fee is used to show the customer that a discount was applied. It can support strikethrough
pricing and discount calculation.

The manual explains that Standard Fee is returned only when it is higher than the final Delivery
Fee. It is tied to assignments such as ASA, Fallback, and Standard Experiment, and it is calculated
from distance-based Delivery Fee rather than from every possible add-on.

## Relationships

- Related to [Delivery Fee](../components/delivery-fee.md): Standard Fee compares against the final
  Delivery Fee.
- Related to [Discount](discount.md): often calculated as the difference between Standard Fee and
  final Delivery Fee.
- Related to [Incentive](incentive.md): Standard Fee helps display incentive value.
- Related to [Basket Value Discount](../components/basket-value-discount.md): can affect whether
  Standard Fee is shown.

## Spec-writing notes

- If a discount should be visible, say whether the Standard Fee should be shown.
- If no visible discount should appear, say whether the final fee is not lower than the Standard Fee
  or whether the incentive does not qualify.
