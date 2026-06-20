# Slide 022 - DPS Comments (2/2)

Source: `DPS User Manual`, slide 22.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: DPS Comments (2/2).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.

## Case

Use DPS Comments (2/2).

Create and/or Update Comments.
When saving a configuration, users are prompted to add a comment. Comments can be edited and added to existing records Additionally, users can user DPS search feature to look for Comments. Prompt that appears after saving Components/Assignment.

## Compiler hints

- Suggested macro: `comments.dps.comments`.
- Source slide: `22`.
- Source folder: `logged/dps/comments`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Create and/or Update Comments
- When saving a configuration, users are prompted to add a comment. Comments can be edited and added to existing records Additionally, users can user DPS search feature to look for Comments. Prompt that appears after saving Components/Assignment
