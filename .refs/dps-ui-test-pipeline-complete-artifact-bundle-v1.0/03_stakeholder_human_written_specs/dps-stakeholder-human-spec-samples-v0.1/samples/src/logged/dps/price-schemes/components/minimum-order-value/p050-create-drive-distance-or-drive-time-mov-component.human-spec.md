# Slide 050 - Create drive distance or drive time MOV component

This is a stakeholder-facing example of the human-written source spec. It is not the generated Gherkin output.

## Source

- Manual: `DPS User Manual (1).pdf`
- Slide: `50`
- Runtime candidate: `yes`

## Assumed inherited context

- Start as a logged-in DPS user with the required access level.
- Use the staging environment unless the spec explicitly overrides it.
- Work inside the selected country and Global Entity.
- Use visible labels, roles, and user-facing text only.
- Do not refer to CSS selectors, component internals, network calls, database rows, or arbitrary waits.
- Use unique names for newly created records so the table assertion is stable.

## Human-written spec

Create a distance- or time-dependent Minimum Order Value component.

- Open Price Schemes.
- Open Components.
- Choose Minimum Order Value.
- Create a new component.
- Fill "Base Component Name" with a unique, meaningful value.
- Activate Fleet Delay to setup a MOV adjustment per Distance/Time Segment based on a Fleet Delay time.
- Fill Drive Time/Distance thresholds with the Minimum Order Value corresponding to said threshold.
- Press "Add Drive Distance/Time Interval" if additional Drive Time/Drive Distance thresholds are needed.
- Save the component.

## Expected visible behavior

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

## Compiler interpretation sketch

- The Vite plugin should inherit folder context before reading this case.
- The compiler should map visible user phrases to the DPS taxonomy, macro catalog, and selector catalog.
- The generated Gherkin/Cucumber/Playwright artifacts should preserve the user-visible intent without exposing implementation details.
