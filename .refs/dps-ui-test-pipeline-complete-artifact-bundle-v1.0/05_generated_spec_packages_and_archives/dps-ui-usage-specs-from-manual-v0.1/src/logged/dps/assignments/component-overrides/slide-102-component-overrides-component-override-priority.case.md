# Slide 102 - Component Overrides: Component Override Priority (1/2)

Source: `DPS User Manual`, slide 102.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Component Overrides: Component Override Priority (1/2).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Update component overrides: component override priority (1/2).

Just like ASA, Component Override Priority hierarchy can be adjusted if needs be.
Select a Component Override of choice.
Edit Priority.

## Compiler hints

- Suggested macro: `assignments.component-overrides.component.overrides.component.override.priority`.
- Source slide: `102`.
- Source folder: `logged/dps/assignments/component-overrides`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Just like ASA, Component Override Priority hierarchy can be adjusted if needs be.
- Select a Component Override of choice
- Edit Priority
