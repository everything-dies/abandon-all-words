# Slide 214 - Concurrent Experiment - Vendor Parent Vertical

Source: `DPS User Manual`, slide 214.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Concurrent Experiment - Vendor Parent Vertical.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Concurrent Experiment - Vendor Parent Vertical.

When setting up the experiment, the vendor parent vertical should be selected, so concurrent experiments can be launched for different verticals. However it is important to consider the following: The "Parent vertical" selection does not limit the vendor selection in the tool. But the parent vertical overwrites your vendor selection. Example: As a user you select "restaurants" as parent vertical but later on select a few restaurants + dmarts in the vendor filter => the experiment will only run on the restaurants Ideally, vendors in the target groups are aligned with the parent vertical selector. This ensures transparency on which vendors are affected by the experiment. All, except Pandora platforms have pages that display a mix of vendors of all parent verticals. In such case, DPS cannot guarantee that experiments are safely separated More information vendor parent vertical can be found in this document created by the pricing team. Assignments: Concurrent Experiment - Details Vendor parent vertical.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.experiments.concurrent.concurrent.experiment.vendor.parent.vertical`.
- Source slide: `214`.
- Source folder: `logged/dps/assignments/experiments/concurrent`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- When setting up the experiment, the vendor parent vertical should be selected, so concurrent experiments can be launched for different verticals. However it is important to consider the following: The "Parent vertical" selection does not limit the vendor selection in the tool. But the parent vertical overwrites your vendor selection. Example: As a user you select "restaurants" as parent vertical but later on select a few restaurants + dmarts in the vendor filter => the experiment will only run on the restaurants Ideally, vendors in the target groups are aligned with the parent vertical selector. This ensures transparency on which vendors are affected by the experiment. All, except Pandora platforms have pages that display a mix of vendors of all parent verticals. In such case, DPS cannot guarantee that experiments are safely separated More information vendor parent vertical can be found in this document created by the pricing team. Assignments: Concurrent Experiment  - Details Vendor parent vertical
