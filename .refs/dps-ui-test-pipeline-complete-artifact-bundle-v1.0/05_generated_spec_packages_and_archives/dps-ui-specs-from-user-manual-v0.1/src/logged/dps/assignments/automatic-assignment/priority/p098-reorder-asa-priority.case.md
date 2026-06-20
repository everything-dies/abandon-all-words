# Reorder ASA priority

- Source manual: DPS User Manual
- Source slide: 98
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Reorder Automatic Assignment priority and save the changes.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Drag an Automatic Assignment to the desired priority rank.
- Save the priority changes.

## Expected visible behavior

- The reordered priority list remains visible after saving.

## Compiler hints

- Intent candidate: `assignments.automatic.assignment.priority.reorder`
- Source page metadata: `manual.dps.page.098`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
