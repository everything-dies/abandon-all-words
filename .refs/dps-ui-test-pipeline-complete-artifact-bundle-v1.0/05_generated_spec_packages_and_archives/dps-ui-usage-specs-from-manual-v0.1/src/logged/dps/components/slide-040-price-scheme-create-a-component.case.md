# Slide 040 - Price Scheme: Create a Component

Source: `DPS User Manual`, slide 40.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Price Scheme: Create a Component.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use a unique component name so the row can be found without colliding with existing data.

## Case

Price Scheme: Create a Component.

To Create a component in DPS select: 1 Price Schemes 2 Components 3 Choose a Component of interest 4 Create New Component Price Scheme: Create a component.

The relevant component table should contain the created or updated item.

## Compiler hints

- Suggested macro: `components.price.scheme.create.a.component`.
- Source slide: `40`.
- Source folder: `logged/dps/components`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- To Create a component in DPS select: 1       Price Schemes 2      Components 3      Choose a Component of interest 4      Create New Component Price Scheme: Create a component
