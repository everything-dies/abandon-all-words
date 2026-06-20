# Slide 123 - Assignments: Subscription Rules Priority (1/2)

Source: `DPS User Manual`, slide 123.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Assignments: Subscription Rules Priority (1/2).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Update assignments: subscription rules priority (1/2).

Just like ASA, Subscription Priority hierarchy can be adjusted if needs be.
Select Subscriptions.
Edit Priority.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.subscriptions.assignments.subscription.rules.priority`.
- Source slide: `123`.
- Source folder: `logged/dps/assignments/subscriptions`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Just like ASA, Subscription Priority hierarchy can be adjusted if needs be.
- Select Subscriptions
- Edit Priority
