# Concurrent Experiment - zone overlap validation

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 213 |
| Draft status | Generated from manual usage instructions |
| Area | assignments |
| Domain candidate | `dps.assignments.experiments.concurrent` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Configure Concurrent Experiment.

Create or activate an experiment that targets a price component, parent vertical, and a set of zones.
Try to activate another experiment with the same price component, same experiment type, same or overlapping zones, and the same parent vertical.
The system should detect the zone overlap during activation.
An error message should be displayed for the overlapping zones.
Adjust the zones so that the experiments no longer overlap.
The expected page, form, menu, or details view should be visible.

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
