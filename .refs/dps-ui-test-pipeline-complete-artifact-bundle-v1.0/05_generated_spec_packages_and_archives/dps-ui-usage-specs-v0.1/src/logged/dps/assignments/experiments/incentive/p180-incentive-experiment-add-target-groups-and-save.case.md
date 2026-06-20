# Incentive Experiment - add target groups and save

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 180 |
| Draft status | Generated from manual usage instructions |
| Area | assignments |
| Domain candidate | `dps.assignments.experiments.incentive` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Exercise Incentive Experiment.

Add Target Group if needed.
Press Save Experiment or Cancel to finalise or to drop.
the Experiment. Warning: To stop an experiment toggle Activate Experiments OFF.
then Save Experiment.
The saved confirmation, save-comment prompt, or saved record should be visible.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.assignments.experiments.incentive.exercise` |
| Primary verb | `exercise` |
| Primary entity | `incentive-experiment` |
| Macro family | `dps.assignments.incentive-experiment.exercise` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
