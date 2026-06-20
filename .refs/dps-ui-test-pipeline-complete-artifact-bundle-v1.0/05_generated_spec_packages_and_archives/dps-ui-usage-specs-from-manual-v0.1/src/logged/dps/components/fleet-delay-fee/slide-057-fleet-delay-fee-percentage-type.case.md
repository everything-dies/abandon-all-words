# Slide 057 - Fleet Delay Fee Percentage Type (1/2)

Source: `DPS User Manual`, slide 57.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Fleet Delay Fee Percentage Type (1/2).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use a unique component name so the row can be found without colliding with existing data.

## Case

Configure Fleet Delay Fee Percentage Type (1/2).

Fill "Base Component Name" with a unique component name for this case.
Select Percentage for the type.
(optional) Input range(s) for Surcharge and/or Discount. These will make sure that the total Surcharge or Discount will remain within this range no matter the percentage applied.

## Compiler hints

- Suggested macro: `components.fleet-delay-fee.fleet.delay.fee.percentage.type`.
- Source slide: `57`.
- Source folder: `logged/dps/components/fleet-delay-fee`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Set a meaningful Base Component Name
- Select Percentage for the type
- (optional) Input range(s) for Surcharge and/or Discount. These will make sure that the total Surcharge or Discount will remain within this range no matter the percentage applied.
