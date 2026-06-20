# Slide 133 - Assignments: Create a Campaign

Source: `DPS User Manual`, slide 133.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Assignments: Create a Campaign.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Assignments: Create a Campaign.

To Create a Campaign in DPS select: Assignments: Create a Campaigns 1 Campaigns 2 Create New Campaign.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.campaigns.assignments.create.a.campaign`.
- Source slide: `133`.
- Source folder: `logged/dps/assignments/campaigns`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- To Create a Campaign in DPS select: Assignments: Create a Campaigns 1       Campaigns 2      Create New Campaign
