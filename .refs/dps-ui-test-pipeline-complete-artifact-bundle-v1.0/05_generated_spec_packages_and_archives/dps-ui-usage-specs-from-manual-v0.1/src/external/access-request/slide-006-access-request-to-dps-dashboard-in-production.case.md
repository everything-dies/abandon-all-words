# Slide 006 - Access Request to DPS Dashboard in Production (1/2)

Source: `DPS User Manual`, slide 6.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Access Request to DPS Dashboard in Production (1/2).

## Inherited and local context

Assume the actor is using the Service Desk access-request wizard, not the DPS Dashboard itself.

## Case

Use Access Request to DPS Dashboard in Production (1/2).

Production Access Access request wizard You can find the form here: Service Desk - Application access request.
Once on the 'Welcome to access request wizard' page, click 'Continue'.
Select a Delivery Hero Application.
Search for 'Dynamic Pricing Service (logistics-dynamic-pricing)' and click 'Continue to attributes'. Attributes (1/2).
In the 'Attributes' section click 'Start' to carry on towards selecting your Namespace(s).

## Compiler hints

- Suggested macro: `access-request.access.request.to.dps.dashboard.in.production`.
- Source slide: `6`.
- Source folder: `external/access-request`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Production Access Access request wizard You can find the form here: Service Desk - Application access request
- Once on the 'Welcome to access request wizard' page, click 'Continue'.
- Select a Delivery Hero Application
- Search for 'Dynamic Pricing Service (logistics-dynamic-pricing)' and click 'Continue to attributes'. Attributes (1/2)
- In the 'Attributes' section click 'Start' to carry on towards selecting your Namespace(s).
