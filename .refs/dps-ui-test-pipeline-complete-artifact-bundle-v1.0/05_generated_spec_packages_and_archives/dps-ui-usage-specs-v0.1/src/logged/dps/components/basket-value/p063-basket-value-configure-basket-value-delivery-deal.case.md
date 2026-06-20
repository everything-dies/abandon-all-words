# Basket Value - configure basket value delivery deal

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 063 |
| Draft status | Generated from manual usage instructions |
| Area | components |
| Domain candidate | `dps.components.basket-value` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.

Configure Basket Value.

Set a meaningful Base Component Name.
Define Basket Value ranges and associate each range to a Delivery Fee Surcharge/Discount.
Add More Values if more range(s) is (are) needed.
Remove to drop a range and its associated Surchage/Discount.
Save the configuration, or cancel to drop.
the component configuration.
The saved confirmation, save-comment prompt, or saved record should be visible.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.components.basket-value.configure` |
| Primary verb | `configure` |
| Primary entity | `basket-value` |
| Macro family | `dps.components.basket-value.configure` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
