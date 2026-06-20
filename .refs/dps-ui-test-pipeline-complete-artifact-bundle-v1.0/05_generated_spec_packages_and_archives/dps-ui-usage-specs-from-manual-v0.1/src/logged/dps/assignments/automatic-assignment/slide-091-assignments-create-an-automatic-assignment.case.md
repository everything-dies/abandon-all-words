# Slide 091 - Assignments: Create an Automatic Assignment

Source: `DPS User Manual`, slide 91.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Assignments: Create an Automatic Assignment.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Assignments: Create an Automatic Assignment.

To Create a ASA in DPS select: 1 Automatic Assignments 2 Create New Assignment.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.automatic-assignment.assignments.create.an.automatic.assignment`.
- Source slide: `91`.
- Source folder: `logged/dps/assignments/automatic-assignment`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- To Create a ASA in DPS select: 1            Automatic Assignments 2             Create New Assignment
