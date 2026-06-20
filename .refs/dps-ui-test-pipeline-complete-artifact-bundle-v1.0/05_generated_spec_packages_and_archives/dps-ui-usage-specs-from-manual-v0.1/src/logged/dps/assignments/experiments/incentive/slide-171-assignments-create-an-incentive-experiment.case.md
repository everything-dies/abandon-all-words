# Slide 171 - Assignments: Create an Incentive Experiment

Source: `DPS User Manual`, slide 171.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Assignments: Create an Incentive Experiment.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Assignments: Create an Incentive Experiment.

To Create an Incentive Experiment in DPS select: Assignments: Incentive Experiments.
Select Experiments Incentive Experiments.
Create New Experiment.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.experiments.incentive.assignments.create.an.incentive.experiment`.
- Source slide: `171`.
- Source folder: `logged/dps/assignments/experiments/incentive`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- To Create an Incentive Experiment in DPS select: Assignments: Incentive Experiments
- Select Experiments Incentive Experiments
- Create New Experiment
