# Concurrent Experiment - parent vertical selection behavior

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 214 |
| Draft status | Generated from manual usage instructions |
| Area | assignments |
| Domain candidate | `dps.assignments.experiments.concurrent` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Configure Concurrent Experiment.

Create or edit an experiment.
Select the intended Vendor Parent Vertical.
Add vendors using the vendor filter.
Include a vendor that does not match the selected parent vertical.
The effective experiment scope should follow the selected parent vertical.
The selected vendors should be reviewed for transparency against the parent vertical.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.assignments.experiments.concurrent.configure` |
| Primary verb | `configure` |
| Primary entity | `concurrent-experiment` |
| Macro family | `dps.assignments.concurrent-experiment.configure` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
