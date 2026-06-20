# Subscriber Experiment - configure vendor filters, parameters, and co-funding

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 188 |
| Draft status | Generated from manual usage instructions |
| Area | assignments |
| Domain candidate | `dps.assignments.experiments.subscriber` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Configure Subscriber Experiment.

Add Filter for vendors.
Set the Value(s) according to the type of Filter.
selected.
(optional) Add Parameter for HVA, Customer Location and/or Time Recurrence.
(if Customer Location) Select Customer Location(s).
Select Co-Funding Mode between Uniform Across Variants (set as relative or absolute) or Inherit Vendor Level Co-Funding (only for HS).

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
