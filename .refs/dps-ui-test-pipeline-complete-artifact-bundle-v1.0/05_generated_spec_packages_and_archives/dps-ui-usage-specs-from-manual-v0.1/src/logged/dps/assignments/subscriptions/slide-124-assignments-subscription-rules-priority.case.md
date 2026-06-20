# Slide 124 - Assignments: Subscription Rules Priority (2/2)

Source: `DPS User Manual`, slide 124.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Assignments: Subscription Rules Priority (2/2).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Update assignments: subscription rules priority (2/2).

Drag a Subscription Rule to the desired priority rank.
Save the priority changes.

The success or saved confirmation should appear.
The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.subscriptions.assignments.subscription.rules.priority`.
- Source slide: `124`.
- Source folder: `logged/dps/assignments/subscriptions`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Organise the hierarchy by dragging the Subscription
- Save or Cancel changes
