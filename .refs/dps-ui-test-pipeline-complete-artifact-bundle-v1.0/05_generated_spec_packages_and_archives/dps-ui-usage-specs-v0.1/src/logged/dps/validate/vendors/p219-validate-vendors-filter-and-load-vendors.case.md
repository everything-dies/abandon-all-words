# Validate Vendors - filter and load vendors

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 219 |
| Draft status | Generated from manual usage instructions |
| Area | validate |
| Domain candidate | `dps.validate.vendors` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.

Open Validate Vendors.

Open the Validate tab.
Open the Vendors tab.
Press Add Filter.
Select a filter condition.
Enter or select the reference value for the filter.
Add another filter when needed.
Remove a filter when it is not needed.
Load Vendors.
The vendor table should display vendors that match the filters.
The vendor table should display the expected result rows.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.validate.vendors.open` |
| Primary verb | `open` |
| Primary entity | `validate-vendors` |
| Macro family | `dps.validate.validate-vendors.open` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
