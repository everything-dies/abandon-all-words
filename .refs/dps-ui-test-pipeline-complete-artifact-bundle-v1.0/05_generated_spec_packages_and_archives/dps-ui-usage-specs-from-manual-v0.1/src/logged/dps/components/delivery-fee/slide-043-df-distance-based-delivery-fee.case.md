# Slide 043 - DF: Distance Based Delivery Fee

Source: `DPS User Manual`, slide 43.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: DF: Distance Based Delivery Fee.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use a unique component name so the row can be found without colliding with existing data.

## Case

Configure DF: Distance Based Delivery Fee.

Fill "Base Component Name" with a unique component name for this case.
Select Drive Distance (Kilometers) or Drive Time (Minutes) depending on the desired type of metric for configuration - Time or Distance.
Input Drive Distance or Drive Time thresholds with the Delivery Fee corresponding to the threshold.
Add another interval when this case needs additional Drive Distance/ Drive Time thresholds.
Click Remove to take off unwanted thresholds.
Save the component configuration.

The success or saved confirmation should appear.
The relevant component table should contain the created or updated item.

## Compiler hints

- Suggested macro: `components.delivery-fee.df.distance.based.delivery.fee`.
- Source slide: `43`.
- Source folder: `logged/dps/components/delivery-fee`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Set a meaningful Base Component Name
- Select Drive Distance (Kilometers) or Drive Time (Minutes) depending on the desired type of metric for configuration - Time or Distance
- Input Drive Distance or Drive Time thresholds with the Delivery Fee corresponding to the threshold
- Click Add More Intervals if additional Drive Distance/ Drive Time thresholds are needed
- Click Remove to take off unwanted thresholds
- Click Save or Cancel to finalise and record or to drop the component configuration
