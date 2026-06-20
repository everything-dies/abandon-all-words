# Slide 153 - Experiment: Import Automatic Assignment for Price Elasticity Test (1/3)

Source: `DPS User Manual`, slide 153.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Experiment: Import Automatic Assignment for Price Elasticity Test (1/3).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Experiment: Import Automatic Assignment for Price Elasticity Test (1/3).

In any type of experiment in DPS, it is possible to import an Automatic Assignment (ASA) to automate the calculation of the Variants' Delivery Fee within an elasticity test setup.
In effect, this will automatically populate the Experiment's Target Group with the vendors associated with the ASA, as well as the variants' values based on a set ratio of the ASA's delivery fee (Control). A current limitation of this automation is that only one Target Group can be configured this way. Experiment: Import Automatic Assignment for Price Elasticity test (1/3).
Choose an Automatic Assignment.
Click Import As.
Select ASA for Price Elasticity Test.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.experiments.experiment.import.automatic.assignment.for.price.elasticity.test`.
- Source slide: `153`.
- Source folder: `logged/dps/assignments/experiments`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- In any type of experiment in DPS, it is possible to import an Automatic Assignment (ASA) to automate the calculation of the Variants' Delivery Fee within an elasticity test setup.
- In effect, this will automatically populate the Experiment's Target Group with the vendors associated with the ASA, as well as the variants' values based on a set ratio of the ASA's delivery fee (Control). A current limitation of this automation is that only one Target Group can be configured this way. Experiment: Import Automatic Assignment for Price Elasticity test (1/3)
- Choose an Automatic Assignment
- Click Import As
- Select ASA for Price Elasticity Test
