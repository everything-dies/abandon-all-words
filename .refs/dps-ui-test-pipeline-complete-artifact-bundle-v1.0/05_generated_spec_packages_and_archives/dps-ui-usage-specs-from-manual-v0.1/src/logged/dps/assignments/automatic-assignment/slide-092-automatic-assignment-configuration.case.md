# Slide 092 - Automatic Assignment Configuration (1/5)

Source: `DPS User Manual`, slide 92.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Automatic Assignment Configuration (1/5).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Automatic Assignment Configuration (1/5).

Fill "Assignment Name" with a unique value for this case.
(optional) Set a Priority to the ASA.
(optional) Select a Target Metric and set a Target value or metric to the ASA.
Add a vendor filter for the target vendors.
Select components to be associated with the filtered vendor(s).

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.automatic-assignment.automatic.assignment.configuration`.
- Source slide: `92`.
- Source folder: `logged/dps/assignments/automatic-assignment`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Set a meaningful Assignment Name
- (optional) Set a Priority to the ASA
- (optional) Select a Target Metric and set a Target value or metric to the ASA
- Add Filter to select the vendor(s) to be associated with the ASA
- Select components to be associated with the filtered vendor(s)
