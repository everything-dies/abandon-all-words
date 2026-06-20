# MOV - configure distance based small basket fee

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 053 |
| Draft status | Generated from manual usage instructions |
| Area | components |
| Domain candidate | `dps.components.minimum-order-value` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Configure MOV.

For Drive Distance Dependent MOV Type, user can configure a Distance Based SBF:.
Activate the Distance Based SBF toggle.
Set a: Soft MOV: basket value to reach for allowing an order Hard MOV: lowest allowed basket value Small Basket Fee Cap: maximum value that can be added to reach the MOV.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.components.minimum-order-value.configure` |
| Primary verb | `configure` |
| Primary entity | `mov` |
| Macro family | `dps.components.mov.configure` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
