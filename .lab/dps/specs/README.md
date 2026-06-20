# DPS Spec Corpus Draft

This folder translates selected DPS manual journeys into exploratory human specs.

The goal is not to preserve the manual wording one-to-one. The goal is to discover what AAW must
understand when a domain person describes DPS behavior in product language.

These specs deliberately avoid selectors, endpoints, JSON response names, Playwright actions, and
MSW handlers. Technical bindings should be connected later by developers or agents.

## Source Anchors

The first slice covers manual areas that put pressure on different parts of the language:

- Price Schemes and Components.
- Delivery Fee, Minimum Order Value, and Fleet Delay Fee setup.
- Automatic Scheme Assignment with filters and conditions.
- Component Overrides and priority order.
- Subscriptions, Campaigns, and Experiments.
- Partial Experiment fallback behavior.
- Validate Vendors and DPS Validator.
- HungerStation Basket-Value Co-funding CSV upload.

## Syntax Under Pressure

The corpus intentionally tries several capabilities that the parser should eventually support:

- State setup: `Given there are no Delivery Fee components named "...".`
- Domain operation outcomes: `Given saving a Delivery Fee component succeeds.`
- Sequenced outcomes:
  `Given the first attempt to save a Delivery Fee component fails because DPS is temporarily unavailable.`
- Retry policy: `And every later attempt to save that Delivery Fee component succeeds.`
- Current subject references: `that component`, `the campaign`, `the selected vendor`,
  `the same save`.
- Repeated form structures: intervals, filters, target groups, variants, and CSV rows.
- Conditional actions: `If All Day is off, set Start Time and End Time.`
- Optional actions: `Optionally set a Priority to the assignment.`
- Relationship assertions: campaigns override ASA, partial experiments fall back to lower
  assignments, validator output shows which assignment produced each fee.

## Initial Finding

The manual is mostly happy-path UI guidance, but useful specs need negative and resilience cases
too. The retry and failure specs in this folder are synthetic on purpose: they expose capabilities
that the product likely needs even when the manual does not spell them out.
