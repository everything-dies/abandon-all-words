# Create percentage Fleet Delay Fee - thresholds

- Source manual: DPS User Manual
- Source slide: 58
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Configure distance/time and fleet-delay thresholds for a percentage Fleet Delay Fee.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- (optional) Import Drive Distance Thresholds setup from an already existing Fleet Delay Fee component. Especially useful when creating similar component setup.
- Select Drive Distances (Kilometers) or Drive Time (Minutes) depending on the metric of interest
- Set Drive Distance range and Add More Intervals if needed
- Set Fleet Delay Thresholds and Add More Intervals if needed
- Set Delivery Fee Surcharge/Discount Percentage value for each Minute or Kilometer range(s)
- Save the component configuration

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `price.schemes.components.fleet.delay.fee.create`
- Source page metadata: `manual.dps.page.058`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
