# Create absolute Fleet Delay Fee

- Source manual: DPS User Manual
- Source slide: 59
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Create an absolute Fleet Delay Fee component.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Fleet Delay Fee Absolute Type

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `price.schemes.components.fleet.delay.fee.create`
- Source page metadata: `manual.dps.page.059`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
