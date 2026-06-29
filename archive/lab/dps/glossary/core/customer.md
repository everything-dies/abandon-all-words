# Customer

The person placing or simulating an order whose pricing outcome DPS calculates.

Aliases: customer, user, shopper, eater

## Meaning

Customer context can affect pricing. DPS may consider the customer's location, subscription status,
customer ID, user ID, order history signals, customer attributes, and whether they match a High
Value Action.

Many pricing rules are not only about the vendor. The same vendor can produce different results for
different customers.

## Relationships

- Related to [Customer Location](../validation/customer-location.md): can determine whether a
  campaign, experiment, or delivery pricing rule applies.
- Related to [Customer Attribute Condition](../pricing-logic/customer-attribute-condition.md):
  targets customers by known attributes.
- Related to [High Value Action](../pricing-logic/high-value-action.md): customer behavior or status
  that may trigger an incentive.
- Related to [Subscriber](subscriber.md): a customer who can receive subscription benefits.

## Spec-writing notes

- Say what kind of customer is being tested: new customer, subscriber, churned customer, high-value
  segment, customer without attributes, and so on.
- If the customer status matters, do not leave it implicit.
