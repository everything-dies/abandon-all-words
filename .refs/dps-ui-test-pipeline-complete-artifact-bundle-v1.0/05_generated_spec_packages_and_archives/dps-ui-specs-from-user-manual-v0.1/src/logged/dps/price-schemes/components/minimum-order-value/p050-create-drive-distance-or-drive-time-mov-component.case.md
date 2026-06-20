# Create drive distance or drive time MOV component

- Source manual: DPS User Manual
- Source slide: 50
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Create a distance- or time-dependent Minimum Order Value component.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Set a meaningful Base Component Name
- Activate Fleet Delay to setup a MOV adjustment per Distance/Time Segment based on a Fleet Delay time
- Input Drive Time/Distance thresholds with the Minimum Order Value corresponding to said threshold
- Click Add Drive Distance/Time Interval if additional Drive Time/Drive Distance thresholds are needed
- Save the component configuration

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `price.schemes.components.minimum.order.value.create`
- Source page metadata: `manual.dps.page.050`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
