# Slide 152 - Experiment: Import Automatic Assignment as Target Groups

Source: `DPS User Manual`, slide 152.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Experiment: Import Automatic Assignment as Target Groups.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Experiment: Import Automatic Assignment as Target Groups.

In any type of experiment in DPS, it is possible to import an Automatic Assignment (ASA) as a Target Group. Doing so will automatically populate the experiment's target group with the vendors associated with that ASA. A current limitation of this automation is that only one Target Group can be configured this way.
Choose an Automatic Assignment.
Click Import As.
Select Automatic Assignment Target Groups.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.experiments.experiment.import.automatic.assignment.as.target.groups`.
- Source slide: `152`.
- Source folder: `logged/dps/assignments/experiments`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- In any type of experiment in DPS, it is possible to import an Automatic Assignment (ASA) as a Target Group. Doing so will automatically populate the experiment's target group with the vendors associated with that ASA. A current limitation of this automation is that only one Target Group can be configured this way.
- Choose an Automatic Assignment
- Click Import As
- Select Automatic Assignment Target Groups
