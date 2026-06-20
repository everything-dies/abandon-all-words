# Create distance-based Delivery Fee component

- Source manual: DPS User Manual
- Source slide: 43
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Create a distance-based Delivery Fee component.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Set a meaningful Base Component Name
- Select Drive Distance (Kilometers) or Drive Time (Minutes) depending on the desired type of metric for configuration - Time or Distance
- Input Drive Distance or Drive Time thresholds with the Delivery Fee corresponding to the threshold
- Click Add More Intervals if additional Drive Distance/ Drive Time thresholds are needed
- Click Remove to take off unwanted thresholds
- Save the component configuration

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `price.schemes.components.delivery.fee.create`
- Source page metadata: `manual.dps.page.043`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
