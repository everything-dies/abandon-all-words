# Create fleet delay MOV component

- Source manual: DPS User Manual
- Source slide: 51
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Create a fleet-delay-dependent Minimum Order Value component.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Set a meaningful Base Component Name
- Input a Flat Minimum Order Value
- Input Fleet Delay thresholds with the Minimum Order Value corresponding to said threshold
- Click Add Fleet Delay Intervals if additional Fleet Delay thresholds are needed
- Save the component configuration

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `price.schemes.components.minimum.order.value.create`
- Source page metadata: `manual.dps.page.051`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
