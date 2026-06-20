# Subscription

An assignment that provides benefits to subscribed customers.

Aliases: Subscription, subscription benefit, subscriber benefit, subscription rule

## Meaning

Subscriptions offer customer benefits in exchange for a recurring fee. In DPS, subscription
discounts and offers are treated as assignments and have high priority in the hierarchy.

Subscription funding can be platform-funded, vendor-funded, or shared between platform and vendor.

## Related concepts

- [Subscriber](../core/subscriber.md): the customer status required for subscription benefits.
- [Co-funding](../pricing-logic/co-funding.md): controls how subscription discounts are funded.
- [Campaign](campaign.md): may compete with Subscription depending on customer status and hierarchy.
- [Assignment Hierarchy](../core/assignment-hierarchy.md): Subscription sits above most other
  assignment types.

## Spec-writing notes

- State whether the customer is subscribed.
- If a campaign is also active, say whether the subscription or campaign should provide the relevant
  component.
