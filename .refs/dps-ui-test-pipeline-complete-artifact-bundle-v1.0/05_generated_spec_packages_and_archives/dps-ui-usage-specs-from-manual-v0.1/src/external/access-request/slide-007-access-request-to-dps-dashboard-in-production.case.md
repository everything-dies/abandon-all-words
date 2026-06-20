# Slide 007 - Access Request to DPS Dashboard in Production (2/2)

Source: `DPS User Manual`, slide 7.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Access Request to DPS Dashboard in Production (2/2).

## Inherited and local context

Assume the actor is using the Service Desk access-request wizard, not the DPS Dashboard itself.

## Case

Use Access Request to DPS Dashboard in Production (2/2).

Attributes (2/2) 1. Request for GLOBAL in the first Namespace. This is mandatory. 2. Click "+ Namespace" to add the entity(ies) of interest. ⚠Do not select 'ALL' for a Namespace as it will result.
in the rejection of the request. Production Access.
Select permissions.
Select permissions ('read' or 'write') -considering that 'write' contains 'read'.
Fill the 'Reason' section.
Click 'Continue to review'.
Review your access request.
Once you have reviewed and if your information is correct, click 'Request access'. If the information is incorrect, regress to the previous steps.

The success or saved confirmation should appear.

## Compiler hints

- Suggested macro: `access-request.access.request.to.dps.dashboard.in.production`.
- Source slide: `7`.
- Source folder: `external/access-request`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Attributes (2/2) 1. Request for GLOBAL in the first Namespace. This is mandatory. 2. Click "+ Namespace" to add the entity(ies) of interest. ⚠Do not select 'ALL' for a Namespace as it will result
- in the rejection of the request. Production Access
- Select permissions
- Select permissions ('read' or 'write') -considering that 'write' contains 'read'.
- Fill the 'Reason' section.
- Click 'Continue to review'
- Review your access request
- Once you have reviewed and if your information is  correct, click 'Request access'. If the information is incorrect, regress to the previous steps.
