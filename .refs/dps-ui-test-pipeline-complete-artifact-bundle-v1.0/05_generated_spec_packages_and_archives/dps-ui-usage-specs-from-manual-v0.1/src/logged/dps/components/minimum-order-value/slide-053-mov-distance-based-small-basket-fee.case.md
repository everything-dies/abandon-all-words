# Slide 053 - MOV: Distance Based Small Basket Fee

Source: `DPS User Manual`, slide 53.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: MOV: Distance Based Small Basket Fee.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use a unique component name so the row can be found without colliding with existing data.

## Case

Configure MOV: Distance Based Small Basket Fee.

For Drive Distance Dependent MOV Type, user can configure a Distance Based SBF:
Activate the Distance Based SBF toggle.
Set a: -Soft MOV: basket value to reach for allowing an order -Hard MOV: lowest allowed basket value -Small Basket Fee Cap: maximum value that can be added to reach the MOV.

## Compiler hints

- Suggested macro: `components.minimum-order-value.mov.distance.based.small.basket.fee`.
- Source slide: `53`.
- Source folder: `logged/dps/components/minimum-order-value`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- For Drive Distance Dependent MOV Type, user can configure a Distance Based SBF:
- Activate the Distance Based SBF toggle
- Set a: -Soft MOV: basket value to reach for allowing an order -Hard MOV: lowest allowed basket value -Small Basket Fee Cap: maximum value that can be added to reach the MOV
