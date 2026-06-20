# Basket-Value Co-funding - CSV field validation

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 033 |
| Draft status | Generated from manual usage instructions |
| Area | validate |
| Domain candidate | `dps.validate.hs-co-funding` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.

Exercise Basket-Value Co-funding.

Prepare a basket-value co-funding CSV file.
Fill either vendor_id or chain_id.
Fill start_date and end_date in YYYY-MM-DD format.
Fill basket_value_min_threshold and basket_value_max_threshold as inclusive numeric values.
Fill the relevant funding amount field.
Provide campaign_id, incentive_exp_id, or subscription_id for the target assignment.
Upload the CSV through HS Co-Funding.
The upload should reject overlapping date ranges for the same vendor or chain when the same Campaign or Subscription applies.
The expected validation output or details should be visible.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.validate.hs-co-funding.exercise` |
| Primary verb | `exercise` |
| Primary entity | `basket-value-co-funding` |
| Macro family | `dps.validate.basket-value-co-funding.exercise` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
