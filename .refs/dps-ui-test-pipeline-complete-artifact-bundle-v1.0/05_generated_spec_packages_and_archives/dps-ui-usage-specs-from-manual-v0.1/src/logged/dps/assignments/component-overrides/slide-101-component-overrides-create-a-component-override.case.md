# Slide 101 - Component Overrides: Create a Component Override

Source: `DPS User Manual`, slide 101.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Component Overrides: Create a Component Override.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Component Overrides: Create a Component Override.

To Create a Component Override in DPS select: Automatic Assignments.
Select the desired Component to override.
Create New Override.

## Compiler hints

- Suggested macro: `assignments.component-overrides.component.overrides.create.a.component.override`.
- Source slide: `101`.
- Source folder: `logged/dps/assignments/component-overrides`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- To Create a Component Override in DPS select: Automatic Assignments
- Select the desired Component to override
- Create New Override
