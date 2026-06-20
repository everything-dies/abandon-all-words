# Slide 184 - Assignments: Create a Subscriber Experiment

Source: `DPS User Manual`, slide 184.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Assignments: Create a Subscriber Experiment.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Assignments: Create a Subscriber Experiment.

To Create a Subscriber Experiment in DPS select: Assignments: Subscriber Experiments.
Select Experiments Subscriber Experiments.
Create New Experiment.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.experiments.subscriber.assignments.create.a.subscriber.experiment`.
- Source slide: `184`.
- Source folder: `logged/dps/assignments/experiments/subscriber`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- To Create a Subscriber Experiment in DPS select: Assignments: Subscriber Experiments
- Select Experiments Subscriber Experiments
- Create New Experiment
