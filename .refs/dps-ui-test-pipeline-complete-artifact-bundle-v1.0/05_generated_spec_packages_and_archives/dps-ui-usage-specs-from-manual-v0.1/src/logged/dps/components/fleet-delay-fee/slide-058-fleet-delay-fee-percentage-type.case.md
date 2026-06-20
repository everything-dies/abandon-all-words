# Slide 058 - Fleet Delay Fee Percentage Type (2/2)

Source: `DPS User Manual`, slide 58.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Fleet Delay Fee Percentage Type (2/2).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use a unique component name so the row can be found without colliding with existing data.

## Case

Configure Fleet Delay Fee Percentage Type (2/2).

(optional) Import Drive Distance Thresholds setup from an already existing Fleet Delay Fee component. Especially useful when creating similar component setup.
Select Drive Distances (Kilometers) or Drive Time (Minutes) depending on the metric of interest.
Set Drive Distance range and Add More Intervals if needed.
Set Fleet Delay Thresholds and Add More Intervals if needed.
Set Delivery Fee Surcharge/Discount Percentage value for each Minute or Kilometer range(s).
Save the component configuration.

The success or saved confirmation should appear.
The relevant component table should contain the created or updated item.

## Compiler hints

- Suggested macro: `components.fleet-delay-fee.fleet.delay.fee.percentage.type`.
- Source slide: `58`.
- Source folder: `logged/dps/components/fleet-delay-fee`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- (optional) Import Drive Distance Thresholds setup from an already existing Fleet Delay Fee component. Especially useful when creating similar component setup.
- Select Drive Distances (Kilometers) or Drive Time (Minutes) depending on the metric of interest
- Set Drive Distance range and Add More Intervals if needed
- Set Fleet Delay Thresholds and Add More Intervals if needed
- Set Delivery Fee Surcharge/Discount Percentage value for each Minute or Kilometer range(s)
- Click Save or Cancel to finalise and record or to drop the component configuration
