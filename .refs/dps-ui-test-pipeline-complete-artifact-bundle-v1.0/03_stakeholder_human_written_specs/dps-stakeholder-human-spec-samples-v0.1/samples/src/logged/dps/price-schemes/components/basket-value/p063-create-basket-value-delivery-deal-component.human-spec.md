# Slide 063 - Create Basket Value delivery deal component

This is a stakeholder-facing example of the human-written source spec. It is not the generated Gherkin output.

## Source

- Manual: `DPS User Manual (1).pdf`
- Slide: `63`
- Runtime candidate: `yes`

## Assumed inherited context

- Start as a logged-in DPS user with the required access level.
- Use the staging environment unless the spec explicitly overrides it.
- Work inside the selected country and Global Entity.
- Use visible labels, roles, and user-facing text only.
- Do not refer to CSS selectors, component internals, network calls, database rows, or arbitrary waits.
- Use unique names for newly created records so the table assertion is stable.

## Human-written spec

Create a Basket Value based delivery deal component.

- Open Price Schemes.
- Open Components.
- Choose Basket Value.
- Create a new component.
- Fill "Base Component Name" with a unique, meaningful value.
- Define Basket Value ranges and associate each range to a Delivery Fee Surcharge/Discount.
- Add More Values if more range(s) is (are) needed.
- Remove to drop a range and its associated Surchage/Discount.
- Save the component.

## Expected visible behavior

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

## Compiler interpretation sketch

- The Vite plugin should inherit folder context before reading this case.
- The compiler should map visible user phrases to the DPS taxonomy, macro catalog, and selector catalog.
- The generated Gherkin/Cucumber/Playwright artifacts should preserve the user-visible intent without exposing implementation details.
