# Slide 125 - Subscriptions (1/6)

This is a stakeholder-facing example of the human-written source spec. It is not the generated Gherkin output.

## Source

- Manual: `DPS User Manual (1).pdf`
- Slide: `125`
- Runtime candidate: `yes`

## Assumed inherited context

- Start as a logged-in DPS user with the required access level.
- Use the staging environment unless the spec explicitly overrides it.
- Work inside the selected country and Global Entity.
- Use visible labels, roles, and user-facing text only.
- Do not refer to CSS selectors, component internals, network calls, database rows, or arbitrary waits.
- Use unique names for newly created records so the table assertion is stable.

## Human-written spec

Configure and save a Subscription Rule.

- Open Subscriptions.
- Create or edit a Subscription Rule.
- Fill "Subscription Rule Name" with a unique, meaningful value.
- (optional) Set a Priority to the Subscription.
- Add a filter to select the vendor(s) to be associated with the Subscription.
- (optional) Adjust the Co-funding cursor to define the benefit's funding share.
- Select component(s) to be associated with the filtered vendor(s).

## Expected visible behavior

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

## Compiler interpretation sketch

- The Vite plugin should inherit folder context before reading this case.
- The compiler should map visible user phrases to the DPS taxonomy, macro catalog, and selector catalog.
- The generated Gherkin/Cucumber/Playwright artifacts should preserve the user-visible intent without exposing implementation details.
