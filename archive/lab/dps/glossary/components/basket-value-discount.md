# Basket Value Discount

A Delivery Fee discount or surcharge based on the customer's basket value.

Aliases: BVD, Basket Value Discount, Basket Value Fee, Basket Value based Delivery Deal, basket deal

## Meaning

Basket Value Discount lets DPS reduce or adjust the Delivery Fee when the basket reaches configured
basket-value ranges. The purpose is to encourage larger baskets while balancing profitability.

Although the acronym says "discount", the manual describes this component as a surcharge or discount
on Delivery Fee depending on Basket Value.

## Relationships

- Related to [Basket Value](basket-value.md): the amount used to determine which range applies.
- Related to [Delivery Fee](delivery-fee.md): the fee adjusted by the basket-value rule.
- Related to [Standard Fee](../pricing-logic/standard-fee.md): may not be shown if the customer
  already reached free delivery through Basket Value Discount in lower assignments.

## Spec-writing notes

- Include the basket range and expected Delivery Fee adjustment.
- Be explicit about whether the expected behavior is a discount, a surcharge, or no change.
