# Slide 088 - Components Setup for each Scheme Assignment

Source: `DPS User Manual`, slide 88.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Components Setup for each Scheme Assignment.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use a unique component name so the row can be found without colliding with existing data.

## Case

Use Components Setup for each Scheme Assignment.

Scheme Assignments-such as Automatic Assignments, Campaigns, and Overrides-are pricing configurations within the DPS setup, structured through various components. For a comprehensive overview:
In DPS select settings on top left corner that is before the global entity id. This provides a clear overview of the requirements of each component (columns) within all scheme assignments (rows). It's a helpful reference when creating or reviewing scheme assignments.

The relevant component table should contain the created or updated item.

## Compiler hints

- Suggested macro: `components.components.setup.for.each.scheme.assignment`.
- Source slide: `88`.
- Source folder: `logged/dps/components`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Scheme Assignments-such as Automatic Assignments, Campaigns, and Overrides-are pricing configurations within the DPS setup, structured through various components. For a comprehensive overview:
- In DPS select settings on top left corner that is before the global entity id. This provides a clear overview of the requirements of each component (columns) within all scheme assignments (rows). It's a helpful reference when creating or reviewing scheme assignments.
