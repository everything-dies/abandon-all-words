# Slide 014 - Select Country and Global Entity

Source: `DPS User Manual`, slide 14.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Select Country and Global Entity.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.

## Case

Use Select Country and Global Entity.

Depending on their rights (Namespace and Permission), a user will have access to one or several Global Entity ID(s) (GEID). 1 - Make sure the Country of interest is selected from the Country dropdown menu 2 - Select a GEID from the top right dropdown menu All configurations and edits for Price Schemes, Campaigns, Automatic Assignments, Experiments, Subscriptions and Optimizations will be associated and applied to the selected GEID.

## Compiler hints

- Suggested macro: `access.select.country.and.global.entity`.
- Source slide: `14`.
- Source folder: `logged/dps/access`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Depending on their rights (Namespace and Permission), a user will have access to one or several Global Entity ID(s) (GEID). 1 - Make sure the Country of interest is selected from the Country dropdown menu 2 - Select a GEID from the top right dropdown menu All configurations and edits for Price Schemes, Campaigns, Automatic Assignments, Experiments, Subscriptions and Optimizations will be associated and applied to the selected GEID.
