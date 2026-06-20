# Incentive Experiments (3/10)

- Source manual: DPS User Manual
- Source slide: 174
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Configure and save an Incentive Experiment.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Set the Number of Variations for the experiment.
- Set Total Participant Share.
- Check Is Incentive for Control or Variant records that should return strikethrough incentive prices.
- Ensure at least one variant is marked as incentive.
- Optionally select an ASA to import configuration from.
- Click Import after selecting an ASA.

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `assignments.experiments.incentive.incentive`
- Source page metadata: `manual.dps.page.174`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
