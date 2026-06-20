# Fleet Delay Fee - absolute type

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 059 |
| Draft status | Generated from manual usage instructions |
| Area | components |
| Domain candidate | `dps.components.fleet-delay-fee` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Configure Fleet Delay Fee.

Set a meaningful Base Component Name.
Select Absolute for the type.
(optional) Import Drive Distance Thresholds setup from an already existing Fleet Delay Fee component. Especially useful.
when creating similar component setup.
Select Drive Distances (Kilometers) or Drive Time (Minutes) depending on the metric of interest.
Set Drive Distance range and Add More Intervals if needed.
Set Fleet Delay Thresholds and Add More Intervals if needed.
Set Delivery Fee Surcharge/Discount Percentage value.
for each Minute or Kilometer range(s).
Save the configuration, or cancel to drop it.
The saved confirmation, save-comment prompt, or saved record should be visible.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.components.fleet-delay-fee.configure` |
| Primary verb | `configure` |
| Primary entity | `fleet-delay-fee` |
| Macro family | `dps.components.fleet-delay-fee.configure` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
