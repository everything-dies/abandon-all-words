# Subscriber Experiments (3/10)

- Source manual: DPS User Manual
- Source slide: 187
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Configure and save a Subscriber Experiment.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Set the Number of Variations for the experiment.
- Set Total Participant Share.
- Toggle Unequal Variant Split according to need.
- Optionally select an ASA to import configuration from or an ASA for Price Elasticity test.

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `assignments.experiments.subscriber.subscriber`
- Source page metadata: `manual.dps.page.187`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
