# Create percentage Fleet Delay Fee - basic fields

- Source manual: DPS User Manual
- Source slide: 57
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Start a percentage Fleet Delay Fee component.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Set a meaningful Base Component Name
- Select Percentage for the type
- (optional) Input range(s) for Surcharge and/or Discount. These will make sure that the total Surcharge or Discount will remain within this range no matter the percentage applied.

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `price.schemes.components.fleet.delay.fee.create`
- Source page metadata: `manual.dps.page.057`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
