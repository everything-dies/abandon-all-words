# MOV - configure drive distance or drive time MOV

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 050 |
| Draft status | Generated from manual usage instructions |
| Area | components |
| Domain candidate | `dps.components.minimum-order-value` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Configure MOV.

Activate Fleet Delay to setup a MOV adjustment per Distance/Time Segment based on a Fleet Delay time.
Enter Drive Time/Distance thresholds with the Minimum Order Value corresponding to said threshold.
Press Add Drive Distance/Time Interval if additional Drive Time/Drive Distance thresholds are needed.
Save the configuration, or cancel to drop.
the component configuration.
The saved confirmation, save-comment prompt, or saved record should be visible.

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
