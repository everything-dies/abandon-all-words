# Slide 197 - Assignments: Create a Switchback Test

Source: `DPS User Manual`, slide 197.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Assignments: Create a Switchback Test.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Assignments: Create a Switchback Test.

To Create a Switchback test in a Standard Experiments or in an Incentive Experiments select: Assignments: Switchback.
Select Experiments Standard Or Incentive Experiments.
Create New Experiment.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.experiments.switchback.assignments.create.a.switchback.test`.
- Source slide: `197`.
- Source folder: `logged/dps/assignments/experiments/switchback`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- To Create a Switchback test in a Standard Experiments or in an Incentive Experiments select: Assignments: Switchback
- Select Experiments Standard Or Incentive Experiments
- Create New Experiment
