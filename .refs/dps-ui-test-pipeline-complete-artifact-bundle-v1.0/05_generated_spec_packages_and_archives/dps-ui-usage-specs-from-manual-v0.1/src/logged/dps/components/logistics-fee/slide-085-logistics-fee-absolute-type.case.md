# Slide 085 - Logistics Fee Absolute Type

Source: `DPS User Manual`, slide 85.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Logistics Fee Absolute Type.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use a unique component name so the row can be found without colliding with existing data.

## Case

Configure Logistics Fee Absolute Type.

Fill "Base Component Name" with a unique component name for this case.
Select Absolute for the type.
Fill "Logistics Fee" with a valid value.
Save the component configuration.

The success or saved confirmation should appear.
The relevant component table should contain the created or updated item.

## Compiler hints

- Suggested macro: `components.logistics-fee.logistics.fee.absolute.type`.
- Source slide: `85`.
- Source folder: `logged/dps/components/logistics-fee`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Set a meaningful Base Component Name
- Select Absolute for the type
- Set the desired Logistics Fee value
- Click Save or Cancel to finalise and record or to drop the component configuration
