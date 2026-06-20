# Customer Attribute Condition

A targeting condition based on known customer attributes.

Aliases: Customer Attribute Condition, customer attributes, CDP attributes, customer targeting

## Meaning

Customer Attribute Conditions let DPS target campaigns or incentive experiments to customers who
match specific attributes. Examples include value segment, recent order frequency, or reorder
probability.

When multiple attributes are used, all specified conditions must be met. If a customer has no value
for an attribute, they are excluded unless the setup includes null values.

## Related concepts

- [Customer Data Platform](../core/customer-data-platform.md): provides customer attributes.
- [Campaign](../assignments/campaign.md): can target customers by attributes.
- [Incentive Experiment](../assignments/incentive-experiment.md): can use customer attributes.
- [High Value Action](high-value-action.md): another way customer behavior can affect eligibility.

## Spec-writing notes

- Name the attribute and expected value or range.
- State what should happen when the customer has no attribute value.
