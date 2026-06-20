# DPS Validator - fill customer, subscription, and order inputs

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 223 |
| Draft status | Generated from manual usage instructions |
| Area | validate |
| Domain candidate | `dps.validate.validator` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Open DPS Validator.

Open the DPS Validator.
Fill customer longitude and latitude.
Optionally fill timestamp, User ID, and Customer ID.
Toggle subscriber status when needed.
Enter or select a vendor code from the auto-suggested list.
Fill Basket Value.
Optionally select Delivery Type.
Optionally enter Schedule Delivery Time.
Optionally select Conditions.
Run the validator calculation.
The expected validation output or details should be visible.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.validate.validator.open` |
| Primary verb | `open` |
| Primary entity | `dps-validator` |
| Macro family | `dps.validate.dps-validator.open` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
