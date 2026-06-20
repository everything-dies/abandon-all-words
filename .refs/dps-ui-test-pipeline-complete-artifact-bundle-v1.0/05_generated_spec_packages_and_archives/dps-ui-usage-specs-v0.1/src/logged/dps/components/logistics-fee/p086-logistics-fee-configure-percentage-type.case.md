# Logistics Fee - configure percentage type

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 086 |
| Draft status | Generated from manual usage instructions |
| Area | components |
| Domain candidate | `dps.components.logistics-fee` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Configure Logistics Fee.

Set a meaningful Base Component Name.
Select Percentage for the type.
Set the desired Logistics Fee value as a percentage of.
the Basket Value.
(optional) Set the Minimum and Maximum values for.
the Logistics Fee.
Save the configuration, or cancel to drop.
the component configuration.
The saved confirmation, save-comment prompt, or saved record should be visible.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.components.logistics-fee.configure` |
| Primary verb | `configure` |
| Primary entity | `logistics-fee` |
| Macro family | `dps.components.logistics-fee.configure` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
