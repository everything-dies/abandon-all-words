# DPS Spec Corpus Draft

This folder translates selected DPS manual journeys into exploratory human specs.

The goal is not to preserve the manual wording one-to-one. The goal is to discover what AAW must
understand when a domain person describes DPS behavior in product language.

These specs deliberately avoid selectors, endpoints, JSON response names, Playwright actions, and
MSW handlers. Technical bindings should be connected later by developers or agents.

The current `*.spec.md` files are still useful as pressure cases, but they lean too much toward
Gherkin-style phrasing. The next iteration should move toward plain Markdown sections, lists,
tables, and prose that product maintainers can read without learning a testing dialect.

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

- State setup: `There is no Delivery Fee component named "...".`
- Domain operation outcomes: `Saving a Delivery Fee component is expected to succeed.`
- Sequenced outcomes:
  `The first attempt to save a Delivery Fee component fails because DPS is temporarily unavailable.`
- Retry policy: `Every later attempt to save that Delivery Fee component succeeds.`
- Dependency and readiness: `Retry only after the temporary error is visible to the user.`
- Current subject references: `that component`, `the campaign`, `the selected vendor`,
  `the same save`.
- Repeated form structures: intervals, filters, target groups, variants, and CSV rows.
- Conditional actions: `If All Day is off, set Start Time and End Time.`
- Optional actions: `Optionally set a Priority to the assignment.`
- Relationship assertions: campaigns override ASA, partial experiments fall back to lower
  assignments, validator output shows which assignment produced each fee.

## Authoring Style Prototypes

[`authoring-styles/partial-experiment-fallback.md`](authoring-styles/partial-experiment-fallback.md)
compares three possible ways to write the same complex DPS rule:

- Sectioned Product Rule: first-class shape for journeys, setup, business rules, and expected
  outcomes.
- Decision Table: first-class shape for matrix-heavy cases, variants, thresholds, and compact
  examples.
- Narrative With Extracted Checks: valuable pressure for prose analysis, but not the safest default
  until diagnostics and review locks are stronger.

The first applied A+B source example is
[`assignments/experiments/partial-experiment-fallback.spec.md`](assignments/experiments/partial-experiment-fallback.spec.md).

## Initial Finding

The manual is mostly happy-path UI guidance, but useful specs need negative and resilience cases
too. The retry and failure specs in this folder are synthetic on purpose: they expose capabilities
that the product likely needs even when the manual does not spell them out.
