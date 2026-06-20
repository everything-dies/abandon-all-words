# Slide 221 - Vendors (3/3)

Source: `DPS User Manual`, slide 221.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Vendors (3/3).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.

## Case

Inspect vendors with Vendors (3/3).

Assignment Type is organised according to the assignment's priority hierarchical order (top is highest priority).
Click an Assignment Name to display a vendor's assignment Could be time condition, high value actions such as new customer or specific customer location.
Open a scheme or component from the vendor details view.

The vendor results should show rows matching the selected filter.

## Compiler hints

- Suggested macro: `validate.vendors.vendors`.
- Source slide: `221`.
- Source folder: `logged/dps/validate/vendors`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Assignment Type is organised according to the assignment's priority hierarchical order (top is highest priority)
- Click an Assignment Name to display a vendor's assignment Could be time condition, high value actions such as new customer or specific customer location.
- Click a Scheme/Component(s) to display a vendor's Scheme or Component(s)
