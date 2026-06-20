# Toggle unequal traffic split

- Source manual: DPS User Manual
- Source slide: 156
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Enable or disable unequal traffic split for an experiment.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Open the experiment configuration.
- Toggle unequal traffic split on or off according to the experiment risk profile.
- Confirm that participant share controls reflect the selected split mode.

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `assignments.experiments.traffic.split.toggle`
- Source page metadata: `manual.dps.page.156`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
