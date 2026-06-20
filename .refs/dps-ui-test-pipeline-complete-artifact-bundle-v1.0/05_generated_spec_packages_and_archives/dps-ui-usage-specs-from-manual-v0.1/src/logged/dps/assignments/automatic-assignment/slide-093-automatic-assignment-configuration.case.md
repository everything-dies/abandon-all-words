# Slide 093 - Automatic Assignment Configuration (2/5)

Source: `DPS User Manual`, slide 93.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Automatic Assignment Configuration (2/5).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Automatic Assignment Configuration (2/5).

(optional) Add Condition if ASA requires a configuration conditioned by location and/or time.
(if condition is active) In the 'Priority' tab, select a component to associate with the condition(s).
(if condition is active) Add Parameter to add Customer Location and/or Time Recurrence condition(s) ⚠It is possible to add multiple Time Recurrence parameters.
for detailed time-related configurations.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.automatic-assignment.automatic.assignment.configuration`.
- Source slide: `93`.
- Source folder: `logged/dps/assignments/automatic-assignment`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- (optional) Add Condition if ASA requires a configuration conditioned by location and/or time
- (if condition is active) In the 'Priority' tab, select a component to associate with the condition(s)
- (if condition is active) Add Parameter to add Customer Location and/or Time Recurrence condition(s) ⚠It is possible to add multiple Time Recurrence parameters
- for detailed time-related configurations
