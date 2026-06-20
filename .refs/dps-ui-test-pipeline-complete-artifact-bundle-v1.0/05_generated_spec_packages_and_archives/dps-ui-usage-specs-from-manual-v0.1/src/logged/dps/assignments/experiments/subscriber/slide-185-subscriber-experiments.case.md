# Slide 185 - Subscriber Experiments (1/10)

Source: `DPS User Manual`, slide 185.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Subscriber Experiments (1/10).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Subscriber Experiments (1/10).

Turn "Activate Experiment" on when the configuration is ready.
Fill "Experiment Name" with a unique value for this case.
Define an Experiment Hypothesis.
Select an Experiment Objective.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.experiments.subscriber.subscriber.experiments`.
- Source slide: `185`.
- Source folder: `logged/dps/assignments/experiments/subscriber`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- When the configuration is ready, do not forget to toggle Activate Experiment ON
- Set a meaningful Experiment Name
- Define an Experiment Hypothesis
- Select an Experiment Objective
