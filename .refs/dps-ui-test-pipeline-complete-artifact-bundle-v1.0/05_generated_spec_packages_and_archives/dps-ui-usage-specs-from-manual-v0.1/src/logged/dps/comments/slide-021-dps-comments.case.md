# Slide 021 - DPS Comments (1/2)

Source: `DPS User Manual`, slide 21.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: DPS Comments (1/2).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.

## Case

Use DPS Comments (1/2).

When creating a Component or Assignment, DPS users have the option to add free-text comments. These comments do not interfere with pricing; they provide a dedicated space to document and communicate the intent, logic, and goals behind specific configurations. Comments address the issue of "knowledge loss" that often occurs when information is stored across multiple, disparate platforms. Comments are visible on the Components/Assignments listing pages as a tooltip, and in Components/Assignments configurations pages. Comment a the listing page as a tooltip Comment on configuration page.

## Compiler hints

- Suggested macro: `comments.dps.comments`.
- Source slide: `21`.
- Source folder: `logged/dps/comments`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- When creating a Component or Assignment, DPS users have the option to add free-text comments. These comments do not interfere with pricing; they provide a dedicated space to document and communicate the intent, logic, and goals behind specific configurations. Comments address the issue of "knowledge loss" that often occurs when information is stored across multiple, disparate platforms. Comments are visible on the Components/Assignments listing pages as a tooltip, and in Components/Assignments configurations pages. Comment a the listing page as a tooltip Comment on configuration page
