# Select Country and Global Entity

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 014 |
| Draft status | Generated from manual usage instructions |
| Area | access |
| Domain candidate | `dps.access.dashboard` |

## Human-language source spec


Open dashboard.

Open the Country selector.
Select the country of interest.
Open the Global Entity selector at the top right.
Select the target Global Entity ID.
The selected Country and Global Entity should be active before editing Price Schemes, Campaigns, Automatic Assignments, Experiments, Subscriptions, or Optimizations.
The expected page, form, menu, or details view should be visible.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.access.dashboard.open` |
| Primary verb | `open` |
| Primary entity | `dashboard` |
| Macro family | `dps.access.dashboard.open` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
