# Create absolute Logistics Fee component

- Source manual: DPS User Manual
- Source slide: 85
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Create an absolute Logistics Fee component.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Set a meaningful Base Component Name
- Select Absolute for the type
- Set the desired Logistics Fee value
- Save the component configuration

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `price.schemes.components.logistics.fee.create`
- Source page metadata: `manual.dps.page.085`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
