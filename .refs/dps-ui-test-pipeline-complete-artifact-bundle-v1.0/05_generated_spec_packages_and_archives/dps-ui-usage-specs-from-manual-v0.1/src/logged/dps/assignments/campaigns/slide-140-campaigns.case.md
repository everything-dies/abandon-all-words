# Slide 140 - Campaigns (5/7)

Source: `DPS User Manual`, slide 140.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Campaigns (5/7).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Campaigns (5/7).

Add a vendor filter for the target vendors.
Fill the selected vendor-filter value.
(optional) Adjust the Co-funding cursor to define the benefit's funding share.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.campaigns.campaigns`.
- Source slide: `140`.
- Source folder: `logged/dps/assignments/campaigns`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Add Filter to select the vendor(s) to be associated with the Campaign
- Set the Value(s) according to the type of Filter selected
- (optional) Adjust the Co-funding cursor to define the benefit's funding share
