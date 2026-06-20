# Slide 134 - Assignments: Campaigns Priority (1/2)

Source: `DPS User Manual`, slide 134.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Assignments: Campaigns Priority (1/2).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Update assignments: campaigns priority (1/2).

Just like ASA, Campaigns Priority hierarchy can be adjusted if needs be.
Select Campaigns.
Edit Priority.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.campaigns.assignments.campaigns.priority`.
- Source slide: `134`.
- Source folder: `logged/dps/assignments/campaigns`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Just like ASA, Campaigns Priority hierarchy can be adjusted if needs be.
- Select Campaigns
- Edit Priority
