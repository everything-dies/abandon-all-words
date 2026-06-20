# DPS Validator - open validator flow

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 222 |
| Draft status | Generated from manual usage instructions |
| Area | validate |
| Domain candidate | `dps.validate.validator` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.

Open DPS Validator.

Open the Validate tab.
Open Validator.
The DPS Validator page should appear.
The page should allow Customer Details, Subscription details, and Order Details to be entered.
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
