# Slide 129 - Subscriptions (5/6)

Source: `DPS User Manual`, slide 129.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Subscriptions (5/6).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Subscriptions (5/6).

(if condition is active) Select a subject on which to apply the HVA condition.
(Un)Tick Number of Orders is less than and set values.
in the empty field.
(Un)Tick Days since first order is less than and set values in the empty field.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.subscriptions.subscriptions`.
- Source slide: `129`.
- Source folder: `logged/dps/assignments/subscriptions`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- (if condition is active) Select a subject on which to apply the HVA condition
- (Un)Tick Number of Orders is less than and set values
- in the empty field
- (Un)Tick Days since first order is less than and set values in the empty field
