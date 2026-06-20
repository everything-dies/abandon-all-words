# ASA - add conditional priority parameters

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 093 |
| Draft status | Generated from manual usage instructions |
| Area | assignments |
| Domain candidate | `dps.assignments.automatic-assignment` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.

Reorder ASA.

(optional) Add Condition if ASA requires a configuration conditioned by location and/or time.
(if condition is active) In the 'Priority' tab, select a component to associate with the condition(s).
(if condition is active) Add Parameter to add Customer Location and/or Time Recurrence condition(s) Warning: It is possible to add multiple Time Recurrence parameters.
for detailed time-related configurations.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.assignments.automatic-assignment.reorder` |
| Primary verb | `reorder` |
| Primary entity | `asa` |
| Macro family | `dps.assignments.asa.reorder` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
