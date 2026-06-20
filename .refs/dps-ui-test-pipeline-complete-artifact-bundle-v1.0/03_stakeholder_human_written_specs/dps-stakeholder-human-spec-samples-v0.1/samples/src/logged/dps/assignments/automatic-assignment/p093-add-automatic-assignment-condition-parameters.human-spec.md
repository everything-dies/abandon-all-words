# Slide 093 - Add Automatic Assignment condition parameters

This is a stakeholder-facing example of the human-written source spec. It is not the generated Gherkin output.

## Source

- Manual: `DPS User Manual (1).pdf`
- Slide: `93`
- Runtime candidate: `yes`

## Assumed inherited context

- Start as a logged-in DPS user with the required access level.
- Use the staging environment unless the spec explicitly overrides it.
- Work inside the selected country and Global Entity.
- Use visible labels, roles, and user-facing text only.
- Do not refer to CSS selectors, component internals, network calls, database rows, or arbitrary waits.
- Use unique names for newly created records so the table assertion is stable.

## Human-written spec

Add location and time-based condition parameters to an Automatic Assignment.

- Open Automatic Assignments.
- Create or edit an Automatic Assignment.
- (optional) Add Condition if ASA requires a configuration conditioned by location and/or time.
- (if condition is active) In the 'Priority' tab, select a component to associate with the condition(s).
- (if condition is active) Add Parameter to add Customer Location and/or Time Recurrence condition(s) Warning:It is possible to add multiple Time Recurrence parameters for detailed time-related configurations.

## Expected visible behavior

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

## Compiler interpretation sketch

- The Vite plugin should inherit folder context before reading this case.
- The compiler should map visible user phrases to the DPS taxonomy, macro catalog, and selector catalog.
- The generated Gherkin/Cucumber/Playwright artifacts should preserve the user-visible intent without exposing implementation details.
