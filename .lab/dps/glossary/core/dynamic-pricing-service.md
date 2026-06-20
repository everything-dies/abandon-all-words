# Dynamic Pricing Service

System used to configure and manage pricing rules such as delivery fees, minimum order values,
surcharges, incentives, campaigns, experiments, and subscriptions.

Aliases: DPS, Dynamic Pricing Service, DPS Dashboard

## Meaning

DPS is the place where pricing behavior is configured for customers and vendors. It lets users
create pricing components, attach those components to vendors through assignments, run campaigns and
experiments, and validate what fees a customer would see in a given situation.

DPS is not only a fee editor. It is a rule system that decides which pricing setup applies when
several possible setups exist at the same time.

## Relationships

- Related to [Price Scheme](price-scheme.md): a collection of pricing components that can be applied
  through DPS.
- Related to [Component](component.md): a pricing building block such as Delivery Fee or Minimum
  Order Value.
- Related to [Assignment](assignment.md): the way a pricing setup is attached to vendors and
  conditions.
- Related to [Assignment Hierarchy](assignment-hierarchy.md): the priority order DPS uses when
  multiple assignments could apply.
- Related to [Validate](../validation/validate.md): the DPS area used to inspect or simulate pricing
  outcomes.

## Spec-writing notes

- When a spec says "in DPS", clarify whether the user is creating a configuration, changing an
  existing one, or validating an expected result.
- When a spec says "the price should be applied", specify the customer, vendor, time, location, and
  relevant assignment type whenever possible.
