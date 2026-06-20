# Slide 222 - DPS Validator

Source: `DPS User Manual`, slide 222.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: DPS Validator.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.

## Case

Use DPS Validator.

This feature allows users to simulate real-world scenarios directly within the UI, providing a clear view of how the final delivery fee is calculated. By offering this transparency into our pricing structure, we empower users to better understand how various components and overrides contribute to the final price.
To access the validator please follow these steps.
Choose Validator.
Open the Validate tab.
Fill customer, subscription, and order details.

The validator output should show fee details and assignment references for the simulated order.

## Compiler hints

- Suggested macro: `validate.validator.dps.validator`.
- Source slide: `222`.
- Source folder: `logged/dps/validate/validator`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- This feature allows users to simulate real-world scenarios directly within the UI, providing a clear view of how the final delivery fee is calculated. By offering this transparency into our pricing structure, we empower users to better understand how various components and overrides contribute to the final price.
- To access the validator please follow these steps
- Click on 'Validator'
- Go to tab: Validate
- Add Customer, Subscription  and Order Details (Next slide)
