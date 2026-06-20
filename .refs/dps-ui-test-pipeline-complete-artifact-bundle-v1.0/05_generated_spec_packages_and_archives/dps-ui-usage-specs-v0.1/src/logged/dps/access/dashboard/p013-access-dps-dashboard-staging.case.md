# Access DPS Dashboard - Staging

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 013 |
| Draft status | Generated from manual usage instructions |
| Area | access |
| Domain candidate | `dps.access.dashboard` |

## Human-language source spec

For this case only, use the staging Ops Portal surface.

Open Access DPS Dashboard.

Open the DH Ops Portal in staging.
Open the Dynamic Pricing Service Dashboard.
In DPS, open the Global Entity selector at the top right.
Select the target Global Entity from the drop-down.
Ignore country selection in staging.
The selected Global Entity should become active.
The expected page, form, menu, or details view should be visible.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.access.dashboard.open` |
| Primary verb | `open` |
| Primary entity | `access-dps-dashboard` |
| Macro family | `dps.access.access-dps-dashboard.open` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
