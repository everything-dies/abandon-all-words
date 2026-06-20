# Slide 012 - Access DPS Dashboard - Production

Source: `DPS User Manual`, slide 12.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Access DPS Dashboard - Production.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.

## Case

Use Access DPS Dashboard - Production.

DPS Dashboard is available through the Ops Portal.
For access, use the link for the brand of interest: Central Foodora Foodpanda Efood Hungerstation PedidosYa Talabat Yemeksepeti Glovo Woowa ⚠DPS Dashboard access may be impeded.
when using a VPN.
Once in the selected Ops Portal:
Click on Dynamic Pricing Service Dashboard.

## Compiler hints

- Suggested macro: `access.access.dps.dashboard.production`.
- Source slide: `12`.
- Source folder: `logged/dps/access`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- DPS Dashboard is available through the Ops Portal.
- For access, use the link for the brand of interest: Central Foodora Foodpanda Efood Hungerstation PedidosYa Talabat Yemeksepeti Glovo Woowa ⚠DPS Dashboard access may be impeded
- when using a VPN
- Once in the selected Ops Portal:
- Click on Dynamic Pricing Service Dashboard
