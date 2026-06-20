# Slide 224 - DPS Validator - Output

Source: `DPS User Manual`, slide 224.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: DPS Validator - Output.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.

## Case

Use DPS Validator - Output.

This section outlines all fees applied to an order placed with this vendor, along with their corresponding assignments. Consider an unsubscribed customer placing an order with Vendor 10040 from a specific location. They will see the following fees: 1. Delivery Fee 2. Service Fee 3. Minimum Order Value All three of the aforementioned fees originate from ASA ID 13865. Additionally, a Payment Method Fee override has been applied, meaning an extra surcharge will be added if this customer chooses to pay with Cash on Delivery (COD). You can click on each ID to view its setup within DPS.
For more detailed information, you can intercept the attached JSON file.

The validator output should show fee details and assignment references for the simulated order.

## Compiler hints

- Suggested macro: `validate.validator.dps.validator.output`.
- Source slide: `224`.
- Source folder: `logged/dps/validate/validator`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- This section outlines all fees applied to an order placed with this vendor, along with their corresponding assignments. Consider an unsubscribed customer placing an order with Vendor 10040 from a specific location. They will see the following fees: 1. Delivery Fee 2. Service Fee 3. Minimum Order Value All three of the aforementioned fees originate from ASA ID 13865. Additionally, a Payment Method Fee override has been applied, meaning an extra surcharge will be added if this customer chooses to pay with Cash on Delivery (COD). You can click on each ID to view its setup within DPS.
- For more detailed information, you can intercept the attached JSON file.
