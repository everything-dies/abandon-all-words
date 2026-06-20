# DPS Validator - inspect fee, assignment, and JSON output

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 224 |
| Draft status | Generated from manual usage instructions |
| Area | validate |
| Domain candidate | `dps.validate.validator` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Validate DPS Validator.

Run a DPS Validator calculation for a vendor and order context.
Review Fee Details.
Confirm that Delivery Fee, Service Fee, and Minimum Order Value sections can be shown when applicable.
Review the Assignments section for the source assignment IDs.
Click an assignment ID to open its setup within DPS.
Review whether a Payment Method Fee override is applied.
Open or intercept the attached JSON for detailed information.
The expected validation output or details should be visible.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.validate.validator.validate` |
| Primary verb | `validate` |
| Primary entity | `dps-validator` |
| Macro family | `dps.validate.dps-validator.validate` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
