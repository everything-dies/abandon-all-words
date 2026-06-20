# Validate Vendors - open assignment, scheme, and component details

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 221 |
| Draft status | Generated from manual usage instructions |
| Area | validate |
| Domain candidate | `dps.validate.vendors` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Open Validate Vendors.

Open a vendor details view from the Vendors validation table.
Review Assignment Type ordering from highest to lowest priority.
Click an Assignment Name.
The selected assignment setup should open.
Click a Scheme or Component link.
The selected scheme or component setup should open.
The expected validation output or details should be visible.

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
