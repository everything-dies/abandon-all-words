# Slide 173 - Incentive Experiments (2/10)

Source: `DPS User Manual`, slide 173.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Incentive Experiments (2/10).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Incentive Experiments (2/10).

Select AB Test.
Select Zones for the experiment.
(optional) Select Parent Verticals for the experiment.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.experiments.incentive.incentive.experiments`.
- Source slide: `173`.
- Source folder: `logged/dps/assignments/experiments/incentive`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Select AB Test
- Select Zones for the experiment
- (optional) Select Parent Verticals for the experiment
