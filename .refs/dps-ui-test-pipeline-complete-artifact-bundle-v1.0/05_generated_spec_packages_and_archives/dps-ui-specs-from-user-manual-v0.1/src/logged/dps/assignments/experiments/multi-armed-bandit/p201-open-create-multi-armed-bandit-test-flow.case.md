# Open create Multi-Armed Bandit test flow

- Source manual: DPS User Manual
- Source slide: 201
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Open the experiment form used to create a Multi-Armed Bandit test.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Open Experiments.
- Choose Standard Experiments or Incentive Experiments.
- Create a new experiment.

## Expected visible behavior

- The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler hints

- Intent candidate: `assignments.experiments.multi.armed.bandit.open`
- Source page metadata: `manual.dps.page.201`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
