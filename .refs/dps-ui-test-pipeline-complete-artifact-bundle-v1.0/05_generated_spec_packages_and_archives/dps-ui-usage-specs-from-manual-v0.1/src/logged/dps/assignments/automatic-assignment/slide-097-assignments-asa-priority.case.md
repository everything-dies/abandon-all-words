# Slide 097 - Assignments: ASA Priority (1/2)

Source: `DPS User Manual`, slide 97.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Assignments: ASA Priority (1/2).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Update assignments: asa priority (1/2).

If not specified while creating a ASA, it will be assigned the lowest priority. However, it is possible to modify the ASAs priority hierarchy. 1 Edit Priority.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.automatic-assignment.assignments.asa.priority`.
- Source slide: `97`.
- Source folder: `logged/dps/assignments/automatic-assignment`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- If not specified while creating a ASA, it will be assigned the lowest priority. However, it is possible to modify the ASAs priority hierarchy. 1       Edit Priority
