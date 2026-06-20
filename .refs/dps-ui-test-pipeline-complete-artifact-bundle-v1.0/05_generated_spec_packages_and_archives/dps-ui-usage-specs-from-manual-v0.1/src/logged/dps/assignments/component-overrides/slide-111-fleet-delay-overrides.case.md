# Slide 111 - Fleet Delay Overrides

Source: `DPS User Manual`, slide 111.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Fleet Delay Overrides.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Fleet Delay Overrides.

Fill "Fleet Delay Override Rule Name" with a unique value for this case.
(optional) Set a Priority to the Override.
Add a vendor filter for the target vendors.
Save Fleet Delay Override.

The success or saved confirmation should appear.
The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.component-overrides.fleet.delay.overrides`.
- Source slide: `111`.
- Source folder: `logged/dps/assignments/component-overrides`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Set a meaningful Fleet Delay Override Rule Name
- (optional) Set a Priority to the Override
- Add Filter to select the vendor(s) to be associated with the Override
- Click Save Fleet Delay Override or Cancel to finalise and record or to drop the Override configuration
