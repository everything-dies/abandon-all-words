# Delivery Fee - configure distance based delivery fee

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 043 |
| Draft status | Generated from manual usage instructions |
| Area | components |
| Domain candidate | `dps.components.delivery-fee` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Configure Delivery Fee.

Open the Delivery Fee component creation form.
Fill Base Component Name with a unique component name.
Choose Drive Distance or Drive Time as the metric.
Fill the distance or time thresholds.
Fill the Delivery Fee value for each threshold.
Add more intervals when another threshold is needed.
Remove an interval when it is not needed.
Save the component.
The saved confirmation or comment prompt should appear.
The saved confirmation, save-comment prompt, or saved record should be visible.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.components.delivery-fee.configure` |
| Primary verb | `configure` |
| Primary entity | `delivery-fee` |
| Macro family | `dps.components.delivery-fee.configure` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
