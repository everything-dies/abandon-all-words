# Slide 125 - Subscriptions (1/6)

Source: `DPS User Manual`, slide 125.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Subscriptions (1/6).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Subscriptions (1/6).

Fill "Subscription Rule Name" with a unique value for this case.
(optional) Set a Priority to the Subscription.
Add a vendor filter for the target vendors.
(optional) Adjust the Co-funding cursor to define the benefit's funding share.
Select component(s) to be associated with the filtered vendor(s).

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.subscriptions.subscriptions`.
- Source slide: `125`.
- Source folder: `logged/dps/assignments/subscriptions`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Set a meaningful Subscription Rule Name
- (optional) Set a Priority to the Subscription
- Add Filter to select the vendor(s) to be associated with the Subscription
- (optional) Adjust the Co-funding cursor to define the benefit's funding share
- Select component(s) to be associated with the filtered vendor(s)
