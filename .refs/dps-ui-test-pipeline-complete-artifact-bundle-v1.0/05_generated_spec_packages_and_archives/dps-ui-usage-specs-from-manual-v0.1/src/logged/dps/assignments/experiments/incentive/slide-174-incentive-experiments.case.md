# Slide 174 - Incentive Experiments (3/10)

Source: `DPS User Manual`, slide 174.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Incentive Experiments (3/10).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Incentive Experiments (3/10).

Set the Number of Variations for the experiment.
Set the Total Participant Share. The share will be equally split between the Control and Variation groups Tick Is Incentive box to flag Control and/or Variant(s) as incentive. Only when it's ticked will DPS return strikethrough prices for incentives. At least one variant must marked as incentive.
(optional) Select an ASA to import a configuration from. Click Import once selected.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.experiments.incentive.incentive.experiments`.
- Source slide: `174`.
- Source folder: `logged/dps/assignments/experiments/incentive`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Set the Number of Variations for the experiment
- Set the Total Participant Share. The share will be equally split between the Control and Variation groups Tick Is Incentive box to flag Control and/or Variant(s) as incentive. Only when it's ticked will DPS return strikethrough prices for incentives. At least one variant must marked as incentive.
- (optional) Select an ASA to import a configuration from. Click Import once selected
