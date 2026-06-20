# Campaign - select override components and save

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 141 |
| Draft status | Generated from manual usage instructions |
| Area | assignments |
| Domain candidate | `dps.assignments.campaigns` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Configure Campaign.

Set Delivery Fee, Minimum Order Value and/or Basket Value Fee components that will act as Override Component(s) for the duration of the Campaign.
Press Save Campaign or Cancel to finalise and record or to drop the Assignment configuration.
The saved confirmation, save-comment prompt, or saved record should be visible.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.assignments.campaigns.configure` |
| Primary verb | `configure` |
| Primary entity | `campaign` |
| Macro family | `dps.assignments.campaign.configure` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
