# Experiment - price elasticity rounding logic

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 155 |
| Draft status | Generated from manual usage instructions |
| Area | assignments |
| Domain candidate | `dps.assignments.experiments.shared` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Configure Experiment.

based on the percentage defined in the previous steps.
Set Minimum and Maximum: result values located out of the set scope, will round to the closest Minimum or Maximum.
Select the Rounding Resolution: the result value will be rounded towards the set Rounding Resolution.
Set Post-Rounding Reduction: a value applied as a subtraction to the result value.
Press Import Variations once setup is complete Experiment: Import Automatic Assignment for Price Elasticity test (3/3).

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.assignments.experiments.shared.configure` |
| Primary verb | `configure` |
| Primary entity | `experiment` |
| Macro family | `dps.assignments.experiment.configure` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
