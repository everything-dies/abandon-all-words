# Campaign

A temporary incentivizing event that changes pricing for selected customers, vendors, times, or
locations.

Aliases: Campaign, incentive campaign, campaign assignment

## Meaning

A Campaign usually provides pricing discounts for an order under specific conditions such as date
range, time recurrence, customer location, High Value Action, customer attributes, or vendor
filters.

Campaigns can temporarily override components such as Delivery Fee, Minimum Order Value, and Basket
Value behavior. When the campaign ends, the underlying assignments take effect again.

## Relationships

- Kind of [Incentive](../pricing-logic/incentive.md): campaigns are one kind of incentive in DPS.
- Funded by [Co-funding](../pricing-logic/co-funding.md): campaign discounts can be funded by
  platform, vendor, or both.
- Ordered by [Assignment Hierarchy](../core/assignment-hierarchy.md): campaigns have higher priority
  than standard experiments and ASA.
- Applies through [Exclusion Component](../pricing-logic/exclusion-component.md): campaigns can
  exclude Basket Value Discount or Long Distance Fee from lower assignments.

## Spec-writing notes

- Include campaign dates, active status, target vendors, target customers, and expected component
  changes.
- Say what should happen after the campaign expires.
