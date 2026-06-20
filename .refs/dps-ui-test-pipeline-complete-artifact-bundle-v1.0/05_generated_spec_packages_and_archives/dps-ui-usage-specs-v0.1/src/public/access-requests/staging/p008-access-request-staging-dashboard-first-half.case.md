# Access request - staging dashboard, first half

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 008 |
| Draft status | Generated from manual usage instructions |
| Area | access |
| Domain candidate | `access.request.staging` |

## Human-language source spec

For this case only, use the external access-request surface instead of the DPS dashboard.

Open Access request.

Open the Service Desk application access request wizard for staging access.
Press Continue on the welcome page.
Search for Dynamic Pricing Service, shown as logistics-dynamic-pricing.
Continue to the attributes step.
Start the attributes selection flow.
The expected page, form, menu, or details view should be visible.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `access.request.staging.open` |
| Primary verb | `open` |
| Primary entity | `access-request` |
| Macro family | `dps.access.access-request.open` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
