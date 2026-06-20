# Slide 073 - Saver Fee

Source: `DPS User Manual`, slide 73.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Saver Fee.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use a unique component name so the row can be found without colliding with existing data.

## Case

Configure Saver Fee.

Fill "Base Component Name" with a unique component name for this case.
Fill "Saver Fee" with a valid value calculated as a percentage of Distance Based Delivery Fee.
(optional) Set Minimum and Maximum Saver Fee values.
Save the component configuration.

The success or saved confirmation should appear.
The relevant component table should contain the created or updated item.

## Compiler hints

- Suggested macro: `components.saver-fee.saver.fee`.
- Source slide: `73`.
- Source folder: `logged/dps/components/saver-fee`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Set a meaningful Base Component Name
- Set the desired Saver Fee calculated as a percentage of Distance Based Delivery Fee
- (optional) Set Minimum and Maximum Saver Fee values
- Click Save or Cancel to finalise and record or to drop the component configuration
