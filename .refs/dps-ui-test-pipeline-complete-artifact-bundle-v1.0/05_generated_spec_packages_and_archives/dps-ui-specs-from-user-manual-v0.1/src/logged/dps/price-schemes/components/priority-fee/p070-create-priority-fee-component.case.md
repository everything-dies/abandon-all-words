# Create Priority Fee component

- Source manual: DPS User Manual
- Source slide: 70
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Create a Priority Fee component.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Set a meaningful Base Component Name
- Set the desired Priority Fee as a percentage of DBDF + Fleet Delay
- (optional) Set Minimum and Maximum Priority Fee values
- Save the component configuration

## Expected visible behavior

- The reordered priority list remains visible after saving.

## Compiler hints

- Intent candidate: `price.schemes.components.priority.fee.create`
- Source page metadata: `manual.dps.page.070`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
