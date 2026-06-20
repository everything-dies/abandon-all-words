# Experiment - import ASA as target groups

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 152 |
| Draft status | Generated from manual usage instructions |
| Area | assignments |
| Domain candidate | `dps.assignments.experiments.shared` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Configure Experiment.

Doing so will automatically populate the experiment's target group with the vendors associated with that ASA.
A current limitation of this automation is that only one Target Group can be configured this way.
Experiment: Import Automatic Assignment as Target Groups.
Choose an Automatic Assignment.
Press Import As.
Select Automatic Assignment Target Groups.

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
