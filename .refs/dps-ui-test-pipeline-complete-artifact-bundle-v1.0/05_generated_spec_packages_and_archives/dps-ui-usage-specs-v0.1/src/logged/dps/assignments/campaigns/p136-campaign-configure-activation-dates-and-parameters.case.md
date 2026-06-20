# Campaign - configure activation, dates, and parameters

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 136 |
| Draft status | Generated from manual usage instructions |
| Area | assignments |
| Domain candidate | `dps.assignments.campaigns` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Configure Campaign.

When the configuration is ready, do not forget to.
toggle Activate Campaign ON.
Set a meaningful Campaign Name.
(optional) Set a Priority to the Campaign.
Set Start Date and End Date for defining the duration of the campaign.
(optional) Add Parameter if the campaign is based on HVA, Customer Location and/or Time Recurrence.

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
