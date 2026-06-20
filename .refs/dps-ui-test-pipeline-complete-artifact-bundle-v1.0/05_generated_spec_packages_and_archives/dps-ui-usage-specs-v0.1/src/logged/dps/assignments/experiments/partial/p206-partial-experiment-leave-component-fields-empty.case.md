# Partial Experiment - leave component fields empty

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 206 |
| Draft status | Generated from manual usage instructions |
| Area | assignments |
| Domain candidate | `dps.assignments.experiments.partial` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Open Partial Experiment.

Open an experiment that supports partial component configuration.
Leave one or more component fields empty.
Save or review the experiment.
The empty component fields should be treated as inherited from lower-priority assignments.
Select a zero-value component only when the intention is to explicitly return zero for that component.
The saved confirmation, save-comment prompt, or saved record should be visible.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.assignments.experiments.partial.open` |
| Primary verb | `open` |
| Primary entity | `partial-experiment` |
| Macro family | `dps.assignments.partial-experiment.open` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
