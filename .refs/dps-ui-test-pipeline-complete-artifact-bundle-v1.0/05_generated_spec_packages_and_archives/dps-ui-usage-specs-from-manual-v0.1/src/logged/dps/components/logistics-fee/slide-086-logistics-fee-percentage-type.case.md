# Slide 086 - Logistics Fee Percentage Type

Source: `DPS User Manual`, slide 86.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Logistics Fee Percentage Type.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use a unique component name so the row can be found without colliding with existing data.

## Case

Configure Logistics Fee Percentage Type.

Fill "Base Component Name" with a unique component name for this case.
Select Percentage for the type.
Fill "Logistics Fee" with a valid value as a percentage of the Basket Value.
(optional) Set the Minimum and Maximum values for the Logistics Fee.
Save the component configuration.

The success or saved confirmation should appear.
The relevant component table should contain the created or updated item.

## Compiler hints

- Suggested macro: `components.logistics-fee.logistics.fee.percentage.type`.
- Source slide: `86`.
- Source folder: `logged/dps/components/logistics-fee`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Set a meaningful Base Component Name
- Select Percentage for the type
- Set the desired Logistics Fee value as a percentage of the Basket Value
- (optional) Set the Minimum and Maximum values for the Logistics Fee
- Click Save or Cancel to finalise and record or to drop the component configuration
