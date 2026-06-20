# Slide 014 - Select country and Global Entity

This is a stakeholder-facing example of the human-written source spec. It is not the generated Gherkin output.

## Source

- Manual: `DPS User Manual (1).pdf`
- Slide: `14`
- Runtime candidate: `yes`

## Assumed inherited context

- Start as a logged-in DPS user with the required access level.
- Use the staging environment unless the spec explicitly overrides it.
- Work inside the selected country and Global Entity.
- Use visible labels, roles, and user-facing text only.
- Do not refer to CSS selectors, component internals, network calls, database rows, or arbitrary waits.

## Human-written spec

Select the country and Global Entity that will own subsequent DPS configurations.

- Select the country of interest from the Country dropdown menu.
- Select the Global Entity ID from the top-right dropdown menu.
- Confirm that subsequent Price Scheme, Campaign, Automatic Assignment, Experiment, Subscription, and Optimization changes are associated with the selected Global Entity.

## Expected visible behavior

- The DPS Dashboard is visible.
- The selected country or Global Entity is visible in the top navigation.

## Compiler interpretation sketch

- The Vite plugin should inherit folder context before reading this case.
- The compiler should map visible user phrases to the DPS taxonomy, macro catalog, and selector catalog.
- The generated Gherkin/Cucumber/Playwright artifacts should preserve the user-visible intent without exposing implementation details.
