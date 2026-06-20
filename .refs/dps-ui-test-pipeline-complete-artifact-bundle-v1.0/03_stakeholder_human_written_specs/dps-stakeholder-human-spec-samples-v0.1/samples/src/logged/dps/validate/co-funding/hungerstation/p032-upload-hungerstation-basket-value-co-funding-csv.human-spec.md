# Slide 032 - Upload HungerStation basket-value co-funding CSV

This is a stakeholder-facing example of the human-written source spec. It is not the generated Gherkin output.

## Source

- Manual: `DPS User Manual (1).pdf`
- Slide: `32`
- Runtime candidate: `yes`

## Assumed inherited context

- Start as a logged-in DPS user with the required access level.
- Use the staging environment unless the spec explicitly overrides it.
- Work inside the selected country and Global Entity.
- Use visible labels, roles, and user-facing text only.
- Do not refer to CSS selectors, component internals, network calls, database rows, or arbitrary waits.
- Use known test vendors and customers so validator results are deterministic.

## Human-written spec

Upload a basket-value co-funding CSV from the Validate tab.

- Open Validate.
- Open the Co-Funding area.
- Open the Validate tab.
- Open the Co-Funding menu.
- Download the template CSV.
- Fill the CSV fields and save the file.
- Choose the saved CSV file.
- Upload the CSV file when the file is complete and loaded properly.

## Expected visible behavior

- The CSV workflow exposes the expected upload state.
- The user receives visible feedback when the upload can continue or is blocked.

## Compiler interpretation sketch

- The Vite plugin should inherit folder context before reading this case.
- The compiler should map visible user phrases to the DPS taxonomy, macro catalog, and selector catalog.
- The generated Gherkin/Cucumber/Playwright artifacts should preserve the user-visible intent without exposing implementation details.
