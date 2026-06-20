# Leave component fields empty for Partial Experiment

- Source manual: DPS User Manual
- Source slide: 206
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Configure a Partial Experiment by leaving selected component fields empty.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Open an experiment target group with component fields.
- Leave the desired component fields empty.
- Confirm that undefined components will be filled from a lower assignment layer.
- Use a zero-value component if the intention is to explicitly exclude a component.

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `assignments.experiments.partial.leave`
- Source page metadata: `manual.dps.page.206`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
