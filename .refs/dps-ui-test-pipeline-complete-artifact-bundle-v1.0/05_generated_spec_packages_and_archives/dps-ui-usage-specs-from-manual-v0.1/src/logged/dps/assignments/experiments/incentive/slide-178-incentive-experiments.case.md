# Slide 178 - Incentive Experiments (7/10)

Source: `DPS User Manual`, slide 178.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Incentive Experiments (7/10).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Incentive Experiments (7/10).

Add Component Type for the experiment.
Select component for Control and Variation(s) for each added component type.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.experiments.incentive.incentive.experiments`.
- Source slide: `178`.
- Source folder: `logged/dps/assignments/experiments/incentive`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Add Component Type for the experiment
- Select component for Control and Variation(s) for each added component type
