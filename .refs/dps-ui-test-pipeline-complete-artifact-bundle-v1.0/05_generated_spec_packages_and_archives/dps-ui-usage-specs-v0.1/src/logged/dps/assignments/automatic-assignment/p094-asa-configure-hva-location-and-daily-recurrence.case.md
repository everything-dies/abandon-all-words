# ASA - configure HVA, location, and daily recurrence

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 094 |
| Draft status | Generated from manual usage instructions |
| Area | assignments |
| Domain candidate | `dps.assignments.automatic-assignment` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.

Configure ASA.

(if condition is active) Select a High Value Action Please be aware there are two different setups in DPS:.
The standard is to just select the action. This uses the calculation done in the Customer Data Platform (CDP), based on the central logic described here.
For talabat scpecifically there is the possibility to target by order counts and days-since-order manually.
(if condition is active) Select a Location in the Customer Location tab if.
the Parameter is active.
(if condition is active) Select Repeat Daily for configuring Time Recurrence that happens on a constant daily basis. Set a Start Time and a End Time for the Daily configuration.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.assignments.automatic-assignment.configure` |
| Primary verb | `configure` |
| Primary entity | `asa` |
| Macro family | `dps.assignments.asa.configure` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
