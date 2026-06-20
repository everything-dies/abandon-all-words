# Slide 094 - Automatic Assignment Configuration (3/5)

Source: `DPS User Manual`, slide 94.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Automatic Assignment Configuration (3/5).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Automatic Assignment Configuration (3/5).

(if condition is active) Select a High Value Action Please be aware there are two different setups in DPS: -The standard is to just select the action. This uses the calculation done in the Customer Data Platform (CDP), based on the central logic described here -.
For talabat specifically there is the possibility to target by order counts and days-since-order manually.
(if condition is active) Select a Location in the Customer Location tab if the Parameter is active.
(if condition is active) Select Repeat Daily for configuring Time Recurrence that happens on a constant daily basis. Set a Start Time and a End Time for the Daily configuration.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.automatic-assignment.automatic.assignment.configuration`.
- Source slide: `94`.
- Source folder: `logged/dps/assignments/automatic-assignment`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- (if condition is active) Select a High Value Action Please be aware there are two different setups in DPS: -The standard is to just select the action. This uses the calculation done in the Customer Data Platform (CDP), based on the central logic described here -
- For talabat scpecifically there is the possibility to target by order counts and days-since-order manually
- (if condition is active) Select a Location in the Customer Location tab if the Parameter is active
- (if condition is active)  Select Repeat Daily for configuring Time Recurrence that happens on a constant daily basis. Set a Start Time and a End Time for the Daily configuration
