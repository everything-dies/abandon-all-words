# Slide 009 - Access Request to DPS Dashboard in Staging (2/2)

Source: `DPS User Manual`, slide 9.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Access Request to DPS Dashboard in Staging (2/2).

## Inherited and local context

Assume the actor is using the Service Desk access-request wizard, not the DPS Dashboard itself.

## Case

Use Access Request to DPS Dashboard in Staging (2/2).

Attributes (2/2).
Add your Namespace. ⚠ In staging, regardless of the country and entity of interest, request access to 'GLOBAL'. Other Namespace do not give access to Staging environment.
Select permissions.
Select permissions ('read' or 'write') -considering that 'write' contains 'read'.
Fill the 'Reason' section.
Click 'Continue to review'.
Review your access request before submission.
Once you have reviewed and if your information are correct, click 'Request access'. If the information are incorrect, regress to the previous steps.

The success or saved confirmation should appear.

## Compiler hints

- Suggested macro: `access-request.access.request.to.dps.dashboard.in.staging`.
- Source slide: `9`.
- Source folder: `external/access-request`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Attributes (2/2)
- Add your Namespace. ⚠ In staging, regardless of the country and entity of interest, request access to 'GLOBAL'. Other Namespace do not give access to Staging environment.
- Select permissions
- Select permissions ('read' or 'write') -considering that 'write' contains 'read'.
- Fill the 'Reason' section.
- Click 'Continue to review'
- Review your access request before submission
- Once you have reviewed and if your information are correct, click 'Request access'. If the information are incorrect, regress to the previous steps.
