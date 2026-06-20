# Fleet Delay Fee

A surcharge or discount intended to manage demand during fleet delay or surge periods.

Aliases: Fleet Delay Fee, Fleet Delay Surcharge, fleet delay, surge fee

## Meaning

Fleet Delay Fee is an add-on component used when delivery delay or fleet pressure is high. It can
charge customers more when delay is high, encourage ordering from closer vendors, and help fund
rider incentives.

DPS can configure Fleet Delay Fee as a percentage or absolute value, and it may depend on distance
or travel time thresholds.

## Relationships

- Related to [Delivery Fee](delivery-fee.md): Fleet Delay Fee adjusts the delivery-related price.
- Related to [Distance Based Delivery Fee](distance-based-delivery-fee.md): both may use distance or
  travel time.
- Related to [Assignment Hierarchy](../core/assignment-hierarchy.md): an empty Fleet Delay component
  may be filled from a lower assignment.

## Spec-writing notes

- Include the fleet delay level and the distance or travel time if they affect the fee.
- Say whether the expected value is a surcharge, discount, or absence of fleet delay pricing.
