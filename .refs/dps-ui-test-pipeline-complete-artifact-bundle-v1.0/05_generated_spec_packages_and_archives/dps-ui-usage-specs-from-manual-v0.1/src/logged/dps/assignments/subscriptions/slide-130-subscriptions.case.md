# Slide 130 - Subscriptions (6/6)

Source: `DPS User Manual`, slide 130.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Subscriptions (6/6).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Subscriptions (6/6).

If necessary, create more Priority with Add Condition The hierarchy of Priorities can be re-arranged by dragging a Priority at the desired rank. Priorities at the top take precedence on the ones below.
Save the subscription rule.

The success or saved confirmation should appear.
The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.subscriptions.subscriptions`.
- Source slide: `130`.
- Source folder: `logged/dps/assignments/subscriptions`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- If necessary, create more Priority with Add Condition The hierarchy of Priorities can be re-arranged by dragging a Priority at the desired rank. Priorities at the top take precedence on the ones below
- Click Save Subscription Rule or Cancel to finalise and record or to drop the Assignment configuration
