# Slide 122 - Assignments: Create a Subscription

Source: `DPS User Manual`, slide 122.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Assignments: Create a Subscription.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Assignments: Create a Subscription.

To Create a Subscription Rule in DPS select: 1 Subscriptions 2 Create Subscription Rule.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.subscriptions.assignments.create.a.subscription`.
- Source slide: `122`.
- Source folder: `logged/dps/assignments/subscriptions`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- To Create a Subscription Rule in DPS select: 1       Subscriptions 2      Create Subscription Rule
