# Slide 126 - Subscriptions (2/6)

This is a stakeholder-facing example of the human-written source spec. It is not the generated Gherkin output.

## Source

- Manual: `DPS User Manual (1).pdf`
- Slide: `126`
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
- (optional) Add Condition if the Subscription requires a configuration conditioned by location, time, and/or HVA.
- (if condition is active) In the 'Priority' tab, select a Component to associate with the condition(s).
- (if condition is active) Add Parameter to add Customer Location, Time Recurrence, and/or HVA condition(s) Warning:It is possible to add multiple Time Recurrence parameters for detailed time-related configurations.

## Expected visible behavior

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

## Compiler interpretation sketch

- The Vite plugin should inherit folder context before reading this case.
- The compiler should map visible user phrases to the DPS taxonomy, macro catalog, and selector catalog.
- The generated Gherkin/Cucumber/Playwright artifacts should preserve the user-visible intent without exposing implementation details.
