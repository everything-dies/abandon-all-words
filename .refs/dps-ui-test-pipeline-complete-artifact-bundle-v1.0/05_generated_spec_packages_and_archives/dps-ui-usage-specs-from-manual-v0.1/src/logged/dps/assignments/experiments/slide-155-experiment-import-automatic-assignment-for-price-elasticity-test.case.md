# Slide 155 - Experiment: Import Automatic Assignment for Price Elasticity Test (3/3)

Source: `DPS User Manual`, slide 155.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Experiment: Import Automatic Assignment for Price Elasticity Test (3/3).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Experiment: Import Automatic Assignment for Price Elasticity Test (3/3).

Select Round Logic Rule to be applied on Variants based on the percentage defined in the previous steps.
Set Minimum and Maximum: result values located out of the set scope, will round to the closest Minimum or Maximum.
Select the Rounding Resolution: the result value will be rounded towards the set Rounding Resolution.
Set Post-Rounding Reduction: a value applied as a subtraction to the result value.
Click Import Variations once setup is complete Experiment: Import Automatic Assignment for Price Elasticity test (3/3).

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.experiments.experiment.import.automatic.assignment.for.price.elasticity.test`.
- Source slide: `155`.
- Source folder: `logged/dps/assignments/experiments`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Select Round Logic Rule to be applied on Variants based on the percentage defined in the previous steps
- Set Minimum and Maximum: result values located out of the set scope, will round to the closest Minimum or Maximum
- Select the Rounding Resolution: the result value will be rounded towards the set Rounding Resolution
- Set Post-Rounding Reduction: a value applied as a subtraction to the result value
- Click Import Variations once setup is complete Experiment: Import Automatic Assignment for Price Elasticity test (3/3)
