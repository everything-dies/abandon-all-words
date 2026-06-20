# Subscriber

A customer who is eligible for subscription benefits.

Aliases: Subscriber, subscribed customer, customer is a subscriber

## Meaning

Subscriber status can change the pricing result because subscription benefits have high priority in
the DPS assignment hierarchy. A subscribed customer may receive different Delivery Fee, Service Fee,
or other benefits than a non-subscribed customer.

The DPS Validator includes a checkbox for subscriber status.

## Relationships

- Related to [Subscription](../assignments/subscription.md): the assignment that provides subscriber
  benefits.
- Related to [Customer](customer.md): subscriber status is part of the customer context.
- Related to [Campaign](../assignments/campaign.md): may compete with subscription behavior
  depending on the customer and hierarchy.

## Spec-writing notes

- Always state whether the customer is subscribed when subscription benefits might apply.
- If comparing subscribed and non-subscribed behavior, write them as separate scenarios.
