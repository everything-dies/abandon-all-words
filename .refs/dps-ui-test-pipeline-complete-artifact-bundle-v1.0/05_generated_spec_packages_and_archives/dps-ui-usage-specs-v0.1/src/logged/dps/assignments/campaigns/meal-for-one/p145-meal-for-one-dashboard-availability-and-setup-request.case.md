# Meal For One - dashboard availability and setup request

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 145 |
| Draft status | Generated from manual usage instructions |
| Area | assignments |
| Domain candidate | `dps.assignments.campaigns.meal-for-one` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.

Open Meal For One.

Open the Meal For One area or search for Meal For One configuration in DPS.
The dashboard should not expose direct Meal For One configuration controls.
The user should be directed to request setup from the DPS engineering team.
The request should mention time period, Vendor IDs or ASA ID, and pricing values for Delivery Fee, Service Fee, and Minimum Order Value.
The expected page, form, menu, or details view should be visible.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.assignments.campaigns.meal-for-one.open` |
| Primary verb | `open` |
| Primary entity | `meal-for-one` |
| Macro family | `dps.assignments.meal-for-one.open` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
