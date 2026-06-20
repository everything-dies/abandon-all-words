# Vendor Group Filters and Tags

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 036 |
| Draft status | Generated from manual usage instructions |
| Area | assignments |
| Domain candidate | `dps.assignments.vendor-filters` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.

Open vendor filters.

Open a flow that targets vendors, such as ASA, Campaigns, Overrides, or Experiments.
Open Vendor Group Filters.
Add filters such as Chain ID, Chain Name, Customer Types, Delivery Types, Name, Tags, Vendor IDs, Vertical Type, Zone IDs, or Zone Names.
Do not use the deprecated Price Scheme IDs filter.
Apply the selected filter values.
The targeted vendor scope should reflect the selected filters.
The expected page, form, menu, or details view should be visible.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.assignments.vendor-filters.open` |
| Primary verb | `open` |
| Primary entity | `vendor-filters` |
| Macro family | `dps.assignments.vendor-filters.open` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
