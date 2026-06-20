# Slide 188 - Subscriber Experiments (4/10)

Source: `DPS User Manual`, slide 188.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Subscriber Experiments (4/10).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Subscriber Experiments (4/10).

Add Filter for vendors.
Fill the selected vendor-filter value.
(optional) Add Parameter for HVA, Customer Location and/or Time Recurrence (if Customer Location) Select Customer Location(s).
Select Co-Funding Mode between Uniform Across Variants (set as relative or absolute) or Inherit Vendor Level Co-Funding (only for HS).

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.experiments.subscriber.subscriber.experiments`.
- Source slide: `188`.
- Source folder: `logged/dps/assignments/experiments/subscriber`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Add Filter for vendors
- Set the Value(s) according to the type of Filter selected
- (optional) Add Parameter for HVA, Customer Location and/or Time Recurrence (if Customer Location) Select Customer Location(s)
- Select Co-Funding Mode between Uniform Across Variants (set as relative or absolute) or Inherit Vendor Level Co-Funding (only for HS)
