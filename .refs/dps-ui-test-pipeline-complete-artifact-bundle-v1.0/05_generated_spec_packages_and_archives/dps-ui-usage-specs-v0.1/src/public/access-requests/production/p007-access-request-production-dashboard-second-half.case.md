# Access request - production dashboard, second half

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 007 |
| Draft status | Generated from manual usage instructions |
| Area | access |
| Domain candidate | `access.request.production` |

## Human-language source spec

For this case only, use the external access-request surface instead of the DPS dashboard.

Open Access request.

Request GLOBAL in the first Namespace field.
Add the needed entity namespace with + Namespace.
Do not select ALL as a namespace.
Choose either read or write permission.
Fill the Reason field.
Continue to review.
Request access when the review information is correct.
Return to previous steps when the review information is incorrect.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `access.request.production.open` |
| Primary verb | `open` |
| Primary entity | `access-request` |
| Macro family | `dps.access.access-request.open` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
