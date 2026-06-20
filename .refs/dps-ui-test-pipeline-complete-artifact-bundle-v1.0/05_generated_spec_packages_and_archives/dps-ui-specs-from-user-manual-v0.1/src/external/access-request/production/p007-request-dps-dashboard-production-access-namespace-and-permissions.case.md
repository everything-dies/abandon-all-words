# Request DPS Dashboard production access - namespace and permissions

- Source manual: DPS User Manual
- Source slide: 7
- Source type: case
- Runtime candidate: no - external or contextual
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Complete the production access request with valid namespace and permission selections.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Request GLOBAL as the first namespace.
- Add each entity namespace of interest with "+ Namespace".
- Do not select ALL as a namespace.
- Select either read or write permission.
- Fill the reason field.
- Continue to review.
- Review the request.
- Request access when the information is correct.

## Expected visible behavior

- The DPS dashboard, selected portal page, or selected entity state is visible.

## Compiler hints

- Intent candidate: `external.access.request.production.request`
- Source page metadata: `manual.dps.page.007`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
