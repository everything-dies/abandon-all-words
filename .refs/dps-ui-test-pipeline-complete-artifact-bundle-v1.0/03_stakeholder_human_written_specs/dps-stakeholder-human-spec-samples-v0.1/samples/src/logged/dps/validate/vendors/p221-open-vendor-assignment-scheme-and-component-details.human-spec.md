# Slide 221 - Open vendor assignment, scheme, and component details

This is a stakeholder-facing example of the human-written source spec. It is not the generated Gherkin output.

## Source

- Manual: `DPS User Manual (1).pdf`
- Slide: `221`
- Runtime candidate: `yes`

## Assumed inherited context

- Start as a logged-in DPS user with the required access level.
- Use the staging environment unless the spec explicitly overrides it.
- Work inside the selected country and Global Entity.
- Use visible labels, roles, and user-facing text only.
- Do not refer to CSS selectors, component internals, network calls, database rows, or arbitrary waits.
- Use known test vendors and customers so validator results are deterministic.

## Human-written spec

Open assignment, scheme, and component details from a vendor validation result.

- Open Validate.
- Open Vendors.
- Review Assignment Type ordered by priority hierarchy.
- Press an Assignment Name to display the vendor assignment.
- Review any displayed condition such as time condition, high value action, or customer location.
- Press a Scheme or Component to display the vendor scheme or component.

## Expected visible behavior

- The Vendors table updates with matching rows.
- The user can open assignment, scheme, and component details from the visible result.

## Compiler interpretation sketch

- The Vite plugin should inherit folder context before reading this case.
- The compiler should map visible user phrases to the DPS taxonomy, macro catalog, and selector catalog.
- The generated Gherkin/Cucumber/Playwright artifacts should preserve the user-visible intent without exposing implementation details.
