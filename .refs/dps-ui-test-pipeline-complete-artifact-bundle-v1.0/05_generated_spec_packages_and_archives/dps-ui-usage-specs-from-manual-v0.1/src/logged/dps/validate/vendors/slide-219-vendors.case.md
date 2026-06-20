# Slide 219 - Vendors (1/3)

Source: `DPS User Manual`, slide 219.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Vendors (1/3).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.

## Case

Inspect vendors with Vendors (1/3).

Select the Validate tab.
Select the Vendors tab.
Click Add Filter to filter vendor based on a selected condition. Multiple filters can be added.
Select a reference value according to the selected filter.
Remove a vendor filter when the case covers filter removal.
Load vendors after the filters are parameterized.

The vendor results should show rows matching the selected filter.

## Compiler hints

- Suggested macro: `validate.vendors.vendors`.
- Source slide: `219`.
- Source folder: `logged/dps/validate/vendors`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Select the Validate tab
- Select the Vendors tab
- Click Add Filter to filter vendor based on a selected condition. Multiple filters can be added.
- Select a reference value according to the selected filter
- Remove a filter if needed
- Load Vendors once a filter(s) is (are) parameterized
