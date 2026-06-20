# Slide 224 - Inspect DPS Validator output

This is a stakeholder-facing example of the human-written source spec. It is not the generated Gherkin output.

## Source

- Manual: `DPS User Manual (1).pdf`
- Slide: `224`
- Runtime candidate: `yes`

## Assumed inherited context

- Start as a logged-in DPS user with the required access level.
- Use the staging environment unless the spec explicitly overrides it.
- Work inside the selected country and Global Entity.
- Use visible labels, roles, and user-facing text only.
- Do not refer to CSS selectors, component internals, network calls, database rows, or arbitrary waits.
- Use known test vendors and customers so validator results are deterministic.

## Human-written spec

Inspect fee details, assignment origins, IDs, and JSON after validator calculation.

- Open Validate.
- Open Validator.
- Run the validator calculation.
- Review Delivery Fee, Service Fee, and Minimum Order Value sections.
- Review the assignments that contributed each fee.
- Review any applied Payment Method Fee override.
- Press each displayed ID to open its setup.
- Open or download the attached JSON for detailed information.

## Expected visible behavior

- The validator form or output section is visible.
- The displayed fee details can be inspected through visible UI sections.

## Compiler interpretation sketch

- The Vite plugin should inherit folder context before reading this case.
- The compiler should map visible user phrases to the DPS taxonomy, macro catalog, and selector catalog.
- The generated Gherkin/Cucumber/Playwright artifacts should preserve the user-visible intent without exposing implementation details.
