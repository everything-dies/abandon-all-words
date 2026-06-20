# Price Scheme - open create component flow

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 040 |
| Draft status | Generated from manual usage instructions |
| Area | components |
| Domain candidate | `dps.components.delivery-fee` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Configure Price Scheme.

Open Price Schemes.
Choose Components.
Choose the component type of interest.
Press Create New Component.
The creation form for the selected component type should open.
The expected page, form, menu, or details view should be visible.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.components.delivery-fee.configure` |
| Primary verb | `configure` |
| Primary entity | `price-scheme` |
| Macro family | `dps.components.price-scheme.configure` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
