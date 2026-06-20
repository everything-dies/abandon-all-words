# Request Meal For One setup

- Source manual: DPS User Manual
- Source slide: 145
- Source type: context
- Runtime candidate: no - external or contextual
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Document the non-dashboard request inputs needed for a Meal For One setup.

## Source spec

For this folder and its descendants, the compiler may use the following inherited vocabulary or constraints unless a child fragment explicitly overrides them.

- Meal For One cannot currently be configured from the DPS Dashboard.
- Regional or local teams must reach out to DPS engineering for setup.
- The request should include time period, vendor IDs or ASA ID, and pricing values for Delivery Fee, Service Fee, and Minimum Order Value.
- To check M41 configuration, create a request and specify the configuration of interest.

## Expected visible behavior

- The compiler can resolve this vocabulary or constraint when descendant case files reference it.

## Compiler hints

- Intent candidate: `external.meal.for.one.requests.request`
- Source page metadata: `manual.dps.page.145`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
