# Filter Vendors in Validate tab

- Source manual: DPS User Manual
- Source slide: 219
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Filter vendors and load their assignment, scheme, and component details.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Select the Validate tab
- Select the Vendors tab
- Click Add Filter to filter vendor based on a selected condition. Multiple filters can be added.
- Select a reference value according to the selected filter
- Remove a filter if needed
- Load Vendors once a filter(s) is (are) parameterized

## Expected visible behavior

- The Vendors table updates to show the requested vendor details, assignments, schemes, or components.

## Compiler hints

- Intent candidate: `validate.vendors.filter`
- Source page metadata: `manual.dps.page.219`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
