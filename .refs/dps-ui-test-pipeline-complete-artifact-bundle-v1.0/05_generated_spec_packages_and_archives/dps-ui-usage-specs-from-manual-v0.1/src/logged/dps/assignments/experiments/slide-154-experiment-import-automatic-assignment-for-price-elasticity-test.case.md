# Slide 154 - Experiment: Import Automatic Assignment for Price Elasticity Test (2/3)

Source: `DPS User Manual`, slide 154.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Experiment: Import Automatic Assignment for Price Elasticity Test (2/3).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Experiment: Import Automatic Assignment for Price Elasticity Test (2/3).

Set up the percentage for each Variant as a ratio of Control.
Click Continue To Rounding Logic.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.experiments.experiment.import.automatic.assignment.for.price.elasticity.test`.
- Source slide: `154`.
- Source folder: `logged/dps/assignments/experiments`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Experiment: Import Automatic Assignment for Price Elasticity test (2/3)
- Set up the percentage for each Variant as a ratio of Control
- Click Continue To Rounding Logic
