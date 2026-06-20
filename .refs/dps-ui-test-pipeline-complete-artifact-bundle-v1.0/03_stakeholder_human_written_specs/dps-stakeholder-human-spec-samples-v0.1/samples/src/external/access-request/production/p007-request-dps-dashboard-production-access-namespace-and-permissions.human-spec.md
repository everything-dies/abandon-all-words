# Slide 007 - Request DPS Dashboard production access - namespace and permissions

This is a stakeholder-facing example of the human-written source spec. It is not the generated Gherkin output.

## Source

- Manual: `DPS User Manual (1).pdf`
- Slide: `7`
- Runtime candidate: `no`

## Assumed inherited context

- This sample belongs to an external access-request flow, not a DPS runtime UI health check.
- Use this as stakeholder-facing documentation unless the Service Desk flow is intentionally automated.
- Use visible labels, roles, and user-facing text only.
- Do not refer to CSS selectors, component internals, network calls, database rows, or arbitrary waits.

## Human-written spec

Complete the production access request with valid namespace and permission selections.

- Request GLOBAL as the first namespace.
- Add each entity namespace of interest with "+ Namespace".
- Do not select ALL as a namespace.
- Select either read or write permission.
- Fill the reason field.
- Continue to review.
- Review the request.
- Request access when the information is correct.

## Expected visible behavior

- The request can be reviewed before submission.
- Invalid namespace choices are visible before the request is sent.

## Compiler interpretation sketch

- The Vite plugin should inherit folder context before reading this case.
- The compiler should map visible user phrases to the DPS taxonomy, macro catalog, and selector catalog.
- The generated Gherkin/Cucumber/Playwright artifacts should preserve the user-visible intent without exposing implementation details.
