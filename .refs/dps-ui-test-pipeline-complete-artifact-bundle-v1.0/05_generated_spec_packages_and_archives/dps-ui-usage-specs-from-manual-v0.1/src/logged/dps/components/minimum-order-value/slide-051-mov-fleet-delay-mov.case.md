# Slide 051 - MOV: Fleet Delay MOV

Source: `DPS User Manual`, slide 51.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: MOV: Fleet Delay MOV.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use a unique component name so the row can be found without colliding with existing data.

## Case

Configure MOV: Fleet Delay MOV.

Fill "Base Component Name" with a unique component name for this case.
Fill "Flat Minimum Order Value" with a valid amount.
Input Fleet Delay thresholds with the Minimum Order Value corresponding to said threshold.
Add another Fleet Delay Intervals when this case needs additional Fleet Delay thresholds.
Save the component configuration.

The success or saved confirmation should appear.
The relevant component table should contain the created or updated item.

## Compiler hints

- Suggested macro: `components.minimum-order-value.mov.fleet.delay.mov`.
- Source slide: `51`.
- Source folder: `logged/dps/components/minimum-order-value`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Set a meaningful Base Component Name
- Input a Flat Minimum Order Value
- Input Fleet Delay thresholds with the Minimum Order Value corresponding to said threshold
- Click Add Fleet Delay Intervals if additional Fleet Delay thresholds are needed
- Click Save or Cancel to finalise and record or to drop the component configuration
