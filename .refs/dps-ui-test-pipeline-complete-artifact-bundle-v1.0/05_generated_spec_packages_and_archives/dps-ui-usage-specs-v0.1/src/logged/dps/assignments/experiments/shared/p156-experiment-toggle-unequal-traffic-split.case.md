# Experiment - toggle unequal traffic split

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 156 |
| Draft status | Generated from manual usage instructions |
| Area | assignments |
| Domain candidate | `dps.assignments.experiments.shared` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Configure Experiment.

Open the traffic split section of an experiment.
Toggle Unequal Variant Split on.
Set uneven traffic split values between variants.
Toggle Unequal Variant Split off.
The participant share should return to an equal split across variants.
The expected page, form, menu, or details view should be visible.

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
