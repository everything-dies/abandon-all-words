# Slide 107 - Priority Fee Overrides

Source: `DPS User Manual`, slide 107.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Priority Fee Overrides.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Configure Priority Fee Overrides.

Fill "Priority Fee Override Rule Name" with a unique value for this case.
(optional) Set a Priority to the Override.
Add a vendor filter for the target vendors.
Save Priority Fee Override.

The success or saved confirmation should appear.
The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.component-overrides.priority.fee.overrides`.
- Source slide: `107`.
- Source folder: `logged/dps/assignments/component-overrides`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Set a meaningful Priority Fee Override Rule Name
- (optional) Set a Priority to the Override
- Add Filter to select the vendor(s) to be associated with the Override
- Click Save Priority Fee Override or Cancel to finalise and record or to drop the Override configuration
