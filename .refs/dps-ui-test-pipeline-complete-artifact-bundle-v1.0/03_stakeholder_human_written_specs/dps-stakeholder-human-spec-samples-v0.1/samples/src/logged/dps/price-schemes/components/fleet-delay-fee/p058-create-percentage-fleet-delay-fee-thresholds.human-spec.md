# Slide 058 - Create percentage Fleet Delay Fee - thresholds

This is a stakeholder-facing example of the human-written source spec. It is not the generated Gherkin output.

## Source

- Manual: `DPS User Manual (1).pdf`
- Slide: `58`
- Runtime candidate: `yes`

## Assumed inherited context

- Start as a logged-in DPS user with the required access level.
- Use the staging environment unless the spec explicitly overrides it.
- Work inside the selected country and Global Entity.
- Use visible labels, roles, and user-facing text only.
- Do not refer to CSS selectors, component internals, network calls, database rows, or arbitrary waits.
- Use unique names for newly created records so the table assertion is stable.

## Human-written spec

Configure distance/time and fleet-delay thresholds for a percentage Fleet Delay Fee.

- Open Price Schemes.
- Open Components.
- Choose Fleet Delay Fee.
- Create a new component.
- (optional) Import Drive Distance Thresholds setup from an already existing Fleet Delay Fee component. Especially useful when creating similar component setup.
- Select Drive Distances (Kilometers) or Drive Time (Minutes) depending on the metric of interest.
- Set Drive Distance range and Add More Intervals if needed.
- Set Fleet Delay Thresholds and Add More Intervals if needed.
- Set Delivery Fee Surcharge/Discount Percentage value for each Minute or Kilometer range(s).
- Save the component.

## Expected visible behavior

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

## Compiler interpretation sketch

- The Vite plugin should inherit folder context before reading this case.
- The compiler should map visible user phrases to the DPS taxonomy, macro catalog, and selector catalog.
- The generated Gherkin/Cucumber/Playwright artifacts should preserve the user-visible intent without exposing implementation details.
