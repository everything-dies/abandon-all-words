# Slide 220 - Vendors (2/3)

Source: `DPS User Manual`, slide 220.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Vendors (2/3).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.

## Case

Inspect vendors with Vendors (2/3).

Edit the vendor filter when the case changes filter values or adds another filter.
See a Vendor's details.
Open the vendor row actions menu to display assignment, scheme, and component details.

The vendor results should show rows matching the selected filter.

## Compiler hints

- Suggested macro: `validate.vendors.vendors`.
- Source slide: `220`.
- Source folder: `logged/dps/validate/vendors`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Edit Filter if need to modify values in filter or add another filter
- See a Vendor's details
- Click the three vertical points to display a vendor's assignment, scheme and component details
