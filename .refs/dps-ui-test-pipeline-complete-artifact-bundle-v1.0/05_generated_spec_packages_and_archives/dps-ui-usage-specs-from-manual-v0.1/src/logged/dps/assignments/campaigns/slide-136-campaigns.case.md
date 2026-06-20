# Slide 136 - Campaigns (1/7)

Source: `DPS User Manual`, slide 136.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Campaigns (1/7).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Campaigns (1/7).

Turn "Activate Campaign" on when the configuration is ready.
Fill "Campaign Name" with a unique value for this case.
(optional) Set a Priority to the Campaign.
Set Start Date and End Date for defining the duration of the campaign.
(optional) Add Parameter if the campaign is based on HVA, Customer Location and/or Time Recurrence.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.campaigns.campaigns`.
- Source slide: `136`.
- Source folder: `logged/dps/assignments/campaigns`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- When the configuration is ready, do not forget to toggle Activate Campaign ON
- Set a meaningful Campaign Name
- (optional) Set a Priority to the Campaign
- Set Start Date and End Date for defining the duration of the campaign
- (optional) Add Parameter if the campaign is based on HVA, Customer Location and/or Time Recurrence
