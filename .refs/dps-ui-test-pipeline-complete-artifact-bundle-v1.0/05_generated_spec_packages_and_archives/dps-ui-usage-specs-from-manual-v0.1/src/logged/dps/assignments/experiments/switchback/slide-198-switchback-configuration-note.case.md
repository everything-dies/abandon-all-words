# Slide 198 - Switchback Configuration Note

Source: `DPS User Manual`, slide 198.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Switchback Configuration Note.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Switchback Configuration Note.

Switchback ⚠Switchback Tests are mostly parameterized in the same way as a an Standard or Incentive Experiment. Refer to the Standard Experiment walkthrough for detailed configuration.
Activate Switchback Test in a Standard or Incentive Experiment ⚠Unlike in Standard or Incentive Experiments, it is not possible to select Parent Vertical for a Switchback Test. Switchback tests also require 100% of the population for each variant.

## Compiler hints

- Suggested macro: `assignments.experiments.switchback.switchback.configuration.note`.
- Source slide: `198`.
- Source folder: `logged/dps/assignments/experiments/switchback`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Switchback ⚠Switchback Tests are mostly parameterized in the same way as a an Standard or Incentive Experiment. Refer to the Standard Experiment walkthrough for detailed configuration.
- Activate Switchback Test in a Standard or Incentive Experiment ⚠Unlike in Standard or Incentive Experiments, it is not possible to select Parent Vertical for a Switchback Test. Switchback tests also require 100% of the population for each variant.
