# Slide 006 - Request DPS Dashboard production access - start request

This is a stakeholder-facing example of the human-written source spec. It is not the generated Gherkin output.

## Source

- Manual: `DPS User Manual (1).pdf`
- Slide: `6`
- Runtime candidate: `no`

## Assumed inherited context

- This sample belongs to an external access-request flow, not a DPS runtime UI health check.
- Use this as stakeholder-facing documentation unless the Service Desk flow is intentionally automated.
- Use visible labels, roles, and user-facing text only.
- Do not refer to CSS selectors, component internals, network calls, database rows, or arbitrary waits.

## Human-written spec

Request production access for the DPS Dashboard through the access request wizard.

- Open the Service Desk application access request form.
- Continue from the welcome page.
- Search for "Dynamic Pricing Service (logistics-dynamic-pricing)".
- Continue to attributes.
- Start the attributes step so namespaces can be selected.

## Expected visible behavior

- The request can be reviewed before submission.
- Invalid namespace choices are visible before the request is sent.

## Compiler interpretation sketch

- The Vite plugin should inherit folder context before reading this case.
- The compiler should map visible user phrases to the DPS taxonomy, macro catalog, and selector catalog.
- The generated Gherkin/Cucumber/Playwright artifacts should preserve the user-visible intent without exposing implementation details.
