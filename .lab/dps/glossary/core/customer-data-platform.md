# Customer Data Platform

The source of customer attributes and behavioral signals used by DPS for targeting.

Aliases: CDP, Customer Data Platform, customer data source

## Meaning

The Customer Data Platform provides information about customers that can be used for targeting
incentives, campaigns, subscriptions, and experiments. Examples include customer lifecycle status,
order frequency, value segmentation, reorder probability, and other behavioral signals.

DPS does not invent these signals itself. It receives them from the customer data source and uses
them as conditions.

## Relationships

- Related to [Customer](customer.md): the person whose attributes or behavior are evaluated.
- Related to [Customer Attribute Condition](../pricing-logic/customer-attribute-condition.md): uses
  customer attributes for targeting.
- Related to [High Value Action](../pricing-logic/high-value-action.md): can be based on customer
  behavior or status from CDP.
- Related to [Incentive](../pricing-logic/incentive.md): often targets customers based on these
  signals.

## Spec-writing notes

- Use business language for the customer segment, such as "new customer" or "high-value customer".
- If the expected result depends on a missing attribute, say whether customers with no value should
  be included or excluded.
