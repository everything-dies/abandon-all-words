# Slide 174 - Incentive Experiments (3/10)

This is a stakeholder-facing example of the human-written source spec. It is not the generated Gherkin output.

## Source

- Manual: `DPS User Manual (1).pdf`
- Slide: `174`
- Runtime candidate: `yes`

## Assumed inherited context

- Start as a logged-in DPS user with the required access level.
- Use the staging environment unless the spec explicitly overrides it.
- Work inside the selected country and Global Entity.
- Use visible labels, roles, and user-facing text only.
- Do not refer to CSS selectors, component internals, network calls, database rows, or arbitrary waits.
- Use unique names for newly created records so the table assertion is stable.

## Human-written spec

Configure and save an Incentive Experiment.

- Open Experiments.
- Create or edit a Incentive Experiment.
- Fill "Number of Variations" for the experiment.
- Fill "Total Participant Share".
- Check Is Incentive for Control or Variant records that should return strikethrough incentive prices.
- Ensure at least one variant is marked as incentive.
- Optionally select an ASA to import configuration from.
- Press "Import" after selecting an ASA.

## Expected visible behavior

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

## Compiler interpretation sketch

- The Vite plugin should inherit folder context before reading this case.
- The compiler should map visible user phrases to the DPS taxonomy, macro catalog, and selector catalog.
- The generated Gherkin/Cucumber/Playwright artifacts should preserve the user-visible intent without exposing implementation details.
