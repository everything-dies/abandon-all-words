# Subscriber Experiment - configure HVA order conditions

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 192 |
| Draft status | Generated from manual usage instructions |
| Area | assignments |
| Domain candidate | `dps.assignments.experiments.subscriber` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Configure Subscriber Experiment.

(if condition is active) Select a subject on which to apply.
the HVA condition.
(Un)Tick Number of Orders is less than and set values in the empty field.
(Un)Tick Days since first order is less than and set values in the empty field.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.assignments.experiments.subscriber.configure` |
| Primary verb | `configure` |
| Primary entity | `subscriber-experiment` |
| Macro family | `dps.assignments.subscriber-experiment.configure` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
