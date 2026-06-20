# Slide 177 - Incentive Experiments (6/10)

Source: `DPS User Manual`, slide 177.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Incentive Experiments (6/10).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Incentive Experiments (6/10).

(if condition is active) Select Repeat Weekly for configuring Time Recurrence that happens on a constant weekly basis.
(if condition is active) Toggle All Day ON if the configuration is for a full day. Toggle All Day OFF if the configuration requires time of the day adjustments.
(if condition is active) Set a Start Time and a End Time.
for the Weekly configuration if All Day toggle is OFF.
Select the day(s) of the week in Repeat on for the Weekly based Time Recurrence.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.experiments.incentive.incentive.experiments`.
- Source slide: `177`.
- Source folder: `logged/dps/assignments/experiments/incentive`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- (if condition is active) Select Repeat Weekly for configuring Time Recurrence that happens on a constant weekly basis
- (if condition is active) Toggle All Day ON if the configuration is for a full day. Toggle All Day OFF if the configuration requires time of the day adjustments
- (if condition is active) Set a Start Time and a End Time
- for the Weekly configuration if All Day toggle is OFF
- Select the day(s) of the week in Repeat on for the Weekly based Time Recurrence
