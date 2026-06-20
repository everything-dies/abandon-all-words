# Long Distance Fee - configure distance or time tiers

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 079 |
| Draft status | Generated from manual usage instructions |
| Area | components |
| Domain candidate | `dps.components.long-distance-fee` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Configure Long Distance Fee.

Select Drive Distance (Kilometers) or Drive Time (Minutes) depending on the desired type of metric for configuration - Time or Distance.
Enter Drive Distance or Drive Time thresholds with the Delivery Fee corresponding to the threshold.
Enter Fee for the desired Drive Distance or Drive Time tier.
Press Add More Intervals if additional Drive Distance/ Drive Time thresholds are needed.
Save the configuration, or cancel to drop.
the component configuration.
The saved confirmation, save-comment prompt, or saved record should be visible.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.components.long-distance-fee.configure` |
| Primary verb | `configure` |
| Primary entity | `long-distance-fee` |
| Macro family | `dps.components.long-distance-fee.configure` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
