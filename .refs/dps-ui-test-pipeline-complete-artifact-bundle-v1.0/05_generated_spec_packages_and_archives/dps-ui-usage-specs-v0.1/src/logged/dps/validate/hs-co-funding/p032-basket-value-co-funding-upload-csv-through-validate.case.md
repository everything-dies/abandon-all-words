# Basket-Value Co-funding - upload CSV through Validate

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 032 |
| Draft status | Generated from manual usage instructions |
| Area | validate |
| Domain candidate | `dps.validate.hs-co-funding` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.

Open Basket-Value Co-funding.

Make sure a Campaign, Subscription, or Incentive Experiment exists for the co-funding target.
Open the Validate tab.
Open the HS Co-Funding menu.
Download the CSV template.
Fill the CSV fields and save the file.
Choose the saved CSV file with Choose CSV File.
Upload the CSV file.
The upload should complete successfully when the CSV is valid.
The saved confirmation, save-comment prompt, or saved record should be visible.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.validate.hs-co-funding.open` |
| Primary verb | `open` |
| Primary entity | `basket-value-co-funding` |
| Macro family | `dps.validate.basket-value-co-funding.open` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
