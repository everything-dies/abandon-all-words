# High Value Action

A customer behavior or status that can trigger an incentive or discount.

Aliases: HVA, High Value Action, customer action, high-value action

## Meaning

High Value Actions are customer conditions sent to DPS from the Customer Data Platform. They can
represent behaviors such as first order, early lifecycle order, reactivation, Quick Commerce trial,
or subscription nudge.

HVA can be configured in experiments, campaigns, subscriptions, and ASA by using conditions.

## Related concepts

- [Customer Data Platform](../core/customer-data-platform.md): provides the customer signals.
- [Incentive](incentive.md): HVA often triggers incentive behavior.
- [Campaign](../assignments/campaign.md) and [Subscription](../assignments/subscription.md): can use
  HVA as a condition.
- [Assignment Hierarchy](../core/assignment-hierarchy.md): HVA assignments and experiments have very
  high priority.

## Spec-writing notes

- Name the customer action, not just "HVA".
- If the scenario depends on customer history, describe the relevant history in human terms.
