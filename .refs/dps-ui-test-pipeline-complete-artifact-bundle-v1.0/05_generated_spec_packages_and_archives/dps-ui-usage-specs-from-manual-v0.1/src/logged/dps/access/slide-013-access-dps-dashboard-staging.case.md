# Slide 013 - Access DPS Dashboard - Staging

Source: `DPS User Manual`, slide 13.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Access DPS Dashboard - Staging.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.

## Case

Use Access DPS Dashboard - Staging.

DPS Dashboard is available through the Ops Portal.
For staging access 1.
Go to the ops portal DH 2.
Click the "Dynamic Pricing Service Dashboard" 3. With DPS open, you can select the Entity ID on the top right 4.
For Woowa access: Woowa staging.
In staging only Please ignore the country selection All entities and brands can be selected in the Global entity drop-down.

## Compiler hints

- Suggested macro: `access.access.dps.dashboard.staging`.
- Source slide: `13`.
- Source folder: `logged/dps/access`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- DPS Dashboard is available through the Ops Portal.
- For staging  access 1.
- Go to the ops portal DH 2.
- Click the "Dynamic Pricing Service Dashboard" 3. With DPS open, you can select the Entity ID on the top right 4.
- For Woowa access: Woowa staging
- In staging only Please ignore the country selection All entities and brands can be selected in the Global entity drop-down
