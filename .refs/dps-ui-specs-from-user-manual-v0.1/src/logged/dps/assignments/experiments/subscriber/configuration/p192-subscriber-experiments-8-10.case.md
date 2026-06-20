# Subscriber Experiments (8/10)

- Source manual: DPS User Manual
- Source slide: 192
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Configure and save a Subscriber Experiment.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- When HVA condition is active, select the subject to which the HVA condition applies.
- Set whether Number of Orders is less than should be checked.
- Fill the Number of Orders threshold when checked.
- Set whether Days since first order is less than should be checked.
- Fill the Days since first order threshold when checked.

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `assignments.experiments.subscriber.subscriber`
- Source page metadata: `manual.dps.page.192`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
