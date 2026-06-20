# Enable Switchback test

- Source manual: DPS User Manual
- Source slide: 198
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Enable Switchback Test in a Standard or Incentive Experiment.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Open a Standard or Incentive Experiment configuration.
- Activate Switchback Test.
- Confirm that Parent Vertical is not selectable for the Switchback test.
- Confirm that the test requires 100% of the population for each variant.

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `assignments.experiments.switchback.enable`
- Source page metadata: `manual.dps.page.198`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
