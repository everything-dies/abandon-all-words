# Slide 223 - DPS Validator - Inputs

Source: `DPS User Manual`, slide 223.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: DPS Validator - Inputs.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.

## Case

Use DPS Validator - Inputs.

Longitude and Latitude (Necessary Field): Indicates the customer's location Please note google map gives value in the format -> [latitude, longitude].
Timestamp (Optional).
User ID (Optional): It's the unique device id also know as perseus client id.
Customer ID (Optional).
Check for Subscriber.
Vendor: Enter a vendor code or select from the auto-suggested list.
Basket Value.
Delivery Type (Optional): options shown on image.
Schedule Delivery Time (Optional).
Conditions (Optional): options shown on image.

The validator output should show fee details and assignment references for the simulated order.

## Compiler hints

- Suggested macro: `validate.validator.dps.validator.inputs`.
- Source slide: `223`.
- Source folder: `logged/dps/validate/validator`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Longitude and Latitude (Necessary Field): Indicates the customer's location Please note google map gives value in the format -> [latitude, longitude]
- Timestamp (Optional)
- User ID (Optional): It's the unique device id also know as perseus client id
- Customer ID (Optional)
- Check for Subscriber
- Vendor: Enter a vendor code or select from the auto-suggested list.
- Basket Value
- Delivery Type (Optional): options shown on image
- Schedule Delivery Time (Optional)
- Conditions (Optional): options shown on image
