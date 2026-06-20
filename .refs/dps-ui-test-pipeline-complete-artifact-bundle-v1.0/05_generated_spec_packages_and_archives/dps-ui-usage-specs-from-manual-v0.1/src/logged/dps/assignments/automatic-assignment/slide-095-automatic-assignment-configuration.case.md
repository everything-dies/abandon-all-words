# Slide 095 - Automatic Assignment Configuration (4/5)

Source: `DPS User Manual`, slide 95.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Automatic Assignment Configuration (4/5).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Automatic Assignment Configuration (4/5).

(if condition is active) Select Repeat Weekly for configuring Time Recurrence that happens on a constant weekly basis.
(if condition is active) Toggle All Day ON if the configuration is for a full day. Toggle All Day OFF if the configuration requires time of the day adjustments.
(if condition is active) Set a Start Time and a End Time.
for the Weekly configuration if All Day toggle is OFF.
Select the day(s) of the week in Repeat on for the Weekly based Time Recurrence.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.automatic-assignment.automatic.assignment.configuration`.
- Source slide: `95`.
- Source folder: `logged/dps/assignments/automatic-assignment`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- (if condition is active) Select Repeat Weekly for configuring Time Recurrence that happens on a constant weekly basis
- (if condition is active) Toggle All Day ON if the configuration is for a full day. Toggle All Day OFF if the configuration requires time of the day adjustments
- (if condition is active) Set a Start Time and a End Time
- for the Weekly configuration if All Day toggle is OFF
- Select the day(s) of the week in Repeat on for the Weekly based Time Recurrence
