# Slide 021 - View DPS comments on listing and configuration pages

This is a stakeholder-facing example of the human-written source spec. It is not the generated Gherkin output.

## Source

- Manual: `DPS User Manual (1).pdf`
- Slide: `21`
- Runtime candidate: `yes`

## Assumed inherited context

- Start as a logged-in DPS user with the required access level.
- Use the staging environment unless the spec explicitly overrides it.
- Work inside the selected country and Global Entity.
- Use visible labels, roles, and user-facing text only.
- Do not refer to CSS selectors, component internals, network calls, database rows, or arbitrary waits.

## Human-written spec

Verify that comments added to components or assignments are visible in the listing tooltip and configuration page.

- Open the relevant DPS component or assignment record.
- Open a component or assignment that already has a comment.
- Hover or focus the comment indicator on the listing page.
- Open the component or assignment configuration page.
- Review the comment field on the configuration page.

## Expected visible behavior

- The comment is visible in the place where a user would expect to review it.
- A search for the comment can find the related record when applicable.

## Compiler interpretation sketch

- The Vite plugin should inherit folder context before reading this case.
- The compiler should map visible user phrases to the DPS taxonomy, macro catalog, and selector catalog.
- The generated Gherkin/Cucumber/Playwright artifacts should preserve the user-visible intent without exposing implementation details.
