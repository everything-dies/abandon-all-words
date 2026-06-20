# Open create Incentive Experiment flow

- Source manual: DPS User Manual
- Source slide: 171
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Open the create-new Incentive Experiment form.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Open Experiments.
- Choose Incentive Experiments.
- Create a new experiment.

## Expected visible behavior

- The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler hints

- Intent candidate: `assignments.experiments.incentive.open`
- Source page metadata: `manual.dps.page.171`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
