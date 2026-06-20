# Request DPS Dashboard staging access - namespace and permissions

- Source manual: DPS User Manual
- Source slide: 9
- Source type: case
- Runtime candidate: no - external or contextual
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Complete the staging access request with the GLOBAL namespace and the required permission.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Add the namespace GLOBAL for staging access.
- Do not use another namespace for staging access.
- Select either read or write permission.
- Fill the reason field.
- Continue to review.
- Review the request.
- Request access when the information is correct.

## Expected visible behavior

- The DPS dashboard, selected portal page, or selected entity state is visible.

## Compiler hints

- Intent candidate: `external.access.request.staging.request`
- Source page metadata: `manual.dps.page.009`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
