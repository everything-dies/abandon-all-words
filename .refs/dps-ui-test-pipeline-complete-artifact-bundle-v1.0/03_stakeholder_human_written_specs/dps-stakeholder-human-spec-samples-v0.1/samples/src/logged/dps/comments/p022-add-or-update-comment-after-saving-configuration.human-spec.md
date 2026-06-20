# Slide 022 - Add or update comment after saving configuration

This is a stakeholder-facing example of the human-written source spec. It is not the generated Gherkin output.

## Source

- Manual: `DPS User Manual (1).pdf`
- Slide: `22`
- Runtime candidate: `yes`

## Assumed inherited context

- Start as a logged-in DPS user with the required access level.
- Use the staging environment unless the spec explicitly overrides it.
- Work inside the selected country and Global Entity.
- Use visible labels, roles, and user-facing text only.
- Do not refer to CSS selectors, component internals, network calls, database rows, or arbitrary waits.

## Human-written spec

Add a free-text comment from the save prompt after saving a component or assignment.

- Open the relevant DPS component or assignment record.
- Save a component or assignment configuration.
- Wait for the save comment prompt to appear.
- Fill the comment field with a concise reason for the change.
- Save the comment prompt.
- Search for the comment text from DPS search.

## Expected visible behavior

- The comment is visible in the place where a user would expect to review it.
- A search for the comment can find the related record when applicable.

## Compiler interpretation sketch

- The Vite plugin should inherit folder context before reading this case.
- The compiler should map visible user phrases to the DPS taxonomy, macro catalog, and selector catalog.
- The generated Gherkin/Cucumber/Playwright artifacts should preserve the user-visible intent without exposing implementation details.
