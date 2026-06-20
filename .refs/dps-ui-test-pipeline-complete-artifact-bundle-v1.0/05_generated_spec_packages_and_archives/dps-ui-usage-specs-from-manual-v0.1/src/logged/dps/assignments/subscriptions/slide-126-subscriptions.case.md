# Slide 126 - Subscriptions (2/6)

Source: `DPS User Manual`, slide 126.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Subscriptions (2/6).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Subscriptions (2/6).

(optional) Add Condition if the Subscription requires a configuration conditioned by location, time, and/or HVA.
(if condition is active) In the 'Priority' tab, select a Component to associate with the condition(s).
(if condition is active) Add Parameter to add Customer Location, Time Recurrence, and/or HVA condition(s) ⚠It is possible to add multiple Time Recurrence parameters.
for detailed time-related configurations.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.subscriptions.subscriptions`.
- Source slide: `126`.
- Source folder: `logged/dps/assignments/subscriptions`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- (optional) Add Condition if the Subscription requires a configuration conditioned by location, time, and/or HVA
- (if condition is active) In the 'Priority' tab, select a Component  to associate with the condition(s)
- (if condition is active) Add Parameter to add Customer Location, Time Recurrence, and/or HVA condition(s) ⚠It is possible to add multiple Time Recurrence parameters
- for detailed time-related configurations
