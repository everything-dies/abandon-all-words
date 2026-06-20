# Slide 079 - Long Distance Fee

Source: `DPS User Manual`, slide 79.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Long Distance Fee.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use a unique component name so the row can be found without colliding with existing data.

## Case

Configure Long Distance Fee.

Fill "Base Component Name" with a unique component name for this case.
Select Drive Distance (Kilometers) or Drive Time (Minutes) depending on the desired type of metric for configuration - Time or Distance.
Input Drive Distance or Drive Time thresholds with the Delivery Fee corresponding to the threshold.
Input Fee for the desired Drive Distance or Drive Time tier.
Add another interval when this case needs additional Drive Distance/ Drive Time thresholds.
Save the component configuration.

The success or saved confirmation should appear.
The relevant component table should contain the created or updated item.

## Compiler hints

- Suggested macro: `components.long-distance-fee.long.distance.fee`.
- Source slide: `79`.
- Source folder: `logged/dps/components/long-distance-fee`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Set a meaningful Base Component Name
- Select Drive Distance (Kilometers) or Drive Time (Minutes) depending on the desired type of metric for configuration - Time or Distance
- Input Drive Distance or Drive Time thresholds with the Delivery Fee corresponding to the threshold
- Input Fee for the desired Drive Distance or Drive Time tier
- Click Add More Intervals if additional Drive Distance/ Drive Time thresholds are needed
- Click Save or Cancel to finalise and record or to drop the component configuration
