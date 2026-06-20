# Slide 048 - MOV: Selection

Source: `DPS User Manual`, slide 48.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: MOV: Selection.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use a unique component name so the row can be found without colliding with existing data.

## Case

Configure MOV: Selection.

When setting up a Minimum Order Value, first select amongst the four MOV Type: Drive Distance Dependent Drive Time Dependent Fleet Delay Dependent Flat MOV.

## Compiler hints

- Suggested macro: `components.minimum-order-value.mov.selection`.
- Source slide: `48`.
- Source folder: `logged/dps/components/minimum-order-value`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- When setting up a Minimum Order Value, first select amongst the four MOV Type: Drive Distance Dependent Drive Time Dependent Fleet Delay Dependent Flat MOV
