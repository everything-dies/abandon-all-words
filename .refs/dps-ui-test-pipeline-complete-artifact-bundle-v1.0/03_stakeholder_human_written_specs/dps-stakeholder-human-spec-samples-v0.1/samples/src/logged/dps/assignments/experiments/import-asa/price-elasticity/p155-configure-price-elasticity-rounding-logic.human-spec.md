# Slide 155 - Configure Price Elasticity rounding logic

This is a stakeholder-facing example of the human-written source spec. It is not the generated Gherkin output.

## Source

- Manual: `DPS User Manual (1).pdf`
- Slide: `155`
- Runtime candidate: `yes`

## Assumed inherited context

- Start as a logged-in DPS user with the required access level.
- Use the staging environment unless the spec explicitly overrides it.
- Work inside the selected country and Global Entity.
- Use visible labels, roles, and user-facing text only.
- Do not refer to CSS selectors, component internals, network calls, database rows, or arbitrary waits.
- Use unique names for newly created records so the table assertion is stable.

## Human-written spec

Complete ASA import settings for a price elasticity test.

- Open Experiments.
- Create or edit a Experiment.
- Select Round Logic Rule to be applied on Variants based on the percentage defined in the previous steps.
- Set Minimum and Maximum: result values located out of the set scope, will round to the closest Minimum or Maximum.
- Select the Rounding Resolution: the result value will be rounded towards the set Rounding Resolution.
- Set Post-Rounding Reduction: a value applied as a subtraction to the result value.
- Press Import Variations once setup is complete.

## Expected visible behavior

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

## Compiler interpretation sketch

- The Vite plugin should inherit folder context before reading this case.
- The compiler should map visible user phrases to the DPS taxonomy, macro catalog, and selector catalog.
- The generated Gherkin/Cucumber/Playwright artifacts should preserve the user-visible intent without exposing implementation details.
