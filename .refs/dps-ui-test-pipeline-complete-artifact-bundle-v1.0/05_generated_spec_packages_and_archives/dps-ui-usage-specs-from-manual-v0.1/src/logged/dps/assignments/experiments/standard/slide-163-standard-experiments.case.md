# Slide 163 - Standard Experiments (4/8)

Source: `DPS User Manual`, slide 163.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Standard Experiments (4/8).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Standard Experiments (4/8).

Add Filter for vendors.
Fill the selected vendor-filter value.
(optional) Add Parameter for Customer Location and/or Time Recurrence (if Customer Location) Select Customer Location(s).

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.experiments.standard.standard.experiments`.
- Source slide: `163`.
- Source folder: `logged/dps/assignments/experiments/standard`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Add Filter for vendors
- Set the Value(s) according to the type of Filter selected
- (optional) Add Parameter for Customer Location and/or Time Recurrence (if Customer Location) Select Customer Location(s)
