# Slide 063 - Basket Value Based Delivery Deal

Source: `DPS User Manual`, slide 63.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Basket Value Based Delivery Deal.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use a unique component name so the row can be found without colliding with existing data.

## Case

Use Basket Value Based Delivery Deal.

Fill "Base Component Name" with a unique component name for this case.
Define Basket Value ranges and associate each range.
to a Delivery Fee Surcharge/Discount.
Add More Values if more range(s) is (are) needed.
Remove to drop a range and its associated Surchage/Discount.
Save the component configuration.

The success or saved confirmation should appear.
The relevant component table should contain the created or updated item.

## Compiler hints

- Suggested macro: `components.basket-value.basket.value.based.delivery.deal`.
- Source slide: `63`.
- Source folder: `logged/dps/components/basket-value`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Basket Value based Delivery Deal
- Set a meaningful Base Component Name
- Define Basket Value ranges and associate each range
- to a Delivery Fee Surcharge/Discount
- Add More Values if more range(s) is (are) needed
- Remove to drop a range and its associated Surchage/Discount
- Click Save or Cancel to finalise and record or to drop the component configuration
