# Request DPS Dashboard production access - start request

- Source manual: DPS User Manual
- Source slide: 6
- Source type: case
- Runtime candidate: no - external or contextual
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Request production access for the DPS Dashboard through the access request wizard.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Open the Service Desk application access request form.
- Continue from the welcome page.
- Search for "Dynamic Pricing Service (logistics-dynamic-pricing)".
- Continue to attributes.
- Start the attributes step so namespaces can be selected.

## Expected visible behavior

- The DPS dashboard, selected portal page, or selected entity state is visible.

## Compiler hints

- Intent candidate: `external.access.request.production.request`
- Source page metadata: `manual.dps.page.006`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
