# Incentive Experiment - configure variants, share, incentive flag, ASA import

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 174 |
| Draft status | Generated from manual usage instructions |
| Area | assignments |
| Domain candidate | `dps.assignments.experiments.incentive` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Configure Incentive Experiment.

Set the Number of Variations for the experiment.
Set the Total Participant Share. The share will be equally split between the Control and Variation groups.
Tick Is Incentive box to flag Control and/or Variant(s) as incentive. Only when it's ticked will DPS return strikethrough prices for incentives. At least one variant must marked as incentive.
(optional) Select an ASA to import a configuration from. Press Import once selected.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.assignments.experiments.incentive.configure` |
| Primary verb | `configure` |
| Primary entity | `incentive-experiment` |
| Macro family | `dps.assignments.incentive-experiment.configure` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
