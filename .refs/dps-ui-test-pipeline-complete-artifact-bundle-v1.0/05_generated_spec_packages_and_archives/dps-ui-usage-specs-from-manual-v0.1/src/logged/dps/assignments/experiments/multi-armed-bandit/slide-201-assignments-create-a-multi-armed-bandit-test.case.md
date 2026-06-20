# Slide 201 - Assignments: Create a Multi-Armed Bandit Test

Source: `DPS User Manual`, slide 201.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Assignments: Create a Multi-Armed Bandit Test.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Assignments: Create a Multi-Armed Bandit Test.

To Create an MAB test in a Standard Experiments or in an Incentive Experiments select: Assignments: Multi-Armed Bandit.
Select Experiments Standard Or Incentive Experiments.
Create New Experiment.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.experiments.multi-armed-bandit.assignments.create.a.multi.armed.bandit.test`.
- Source slide: `201`.
- Source folder: `logged/dps/assignments/experiments/multi-armed-bandit`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- To Create an MAB test in a Standard Experiments or in an Incentive Experiments select: Assignments: Multi-Armed Bandit
- Select Experiments Standard Or Incentive Experiments
- Create New Experiment
