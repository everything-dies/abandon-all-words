# Slide 202 - Multi-Armed Bandit Configuration Note

Source: `DPS User Manual`, slide 202.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Multi-Armed Bandit Configuration Note.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Multi-Armed Bandit Configuration Note.

Multi-Armed Bandit ⚠Switchback Tests are mostly parameterized in the same way as a an Standard or Incentive Experiment. Refer to the Standard Experiment walkthrough for detailed configuration. ⚠Make sure an Experiment Objective is selected, as it is against this KPI that the share between variants is updated.
Enable Multi-Armed Bandit in a Standard or Incentive Experiment.

## Compiler hints

- Suggested macro: `assignments.experiments.multi-armed-bandit.multi.armed.bandit.configuration.note`.
- Source slide: `202`.
- Source folder: `logged/dps/assignments/experiments/multi-armed-bandit`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Multi-Armed Bandit ⚠Switchback Tests are mostly parameterized in the same way as a an Standard or Incentive Experiment. Refer to the Standard Experiment walkthrough for detailed configuration. ⚠Make sure an Experiment Objective is selected, as it is against this KPI that the share between variants is updated.
- Enable Multi-Armed Bandit in a Standard or Incentive Experiment
