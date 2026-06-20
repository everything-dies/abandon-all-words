# Slide 141 - Campaigns (6/7)

Source: `DPS User Manual`, slide 141.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Campaigns (6/7).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Campaigns (6/7).

Set Delivery Fee, Minimum Order Value and/or.
Basket Value Fee components that will act as Override Component(s) for the duration of the Campaign.
Save the campaign.

The success or saved confirmation should appear.
The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.campaigns.campaigns`.
- Source slide: `141`.
- Source folder: `logged/dps/assignments/campaigns`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Set Delivery Fee, Minimum Order Value and/or
- Basket Value Fee components that will act as Override Component(s) for the duration of the Campaign
- Click Save Campaign or Cancel to finalise and record or to drop the Assignment configuration
