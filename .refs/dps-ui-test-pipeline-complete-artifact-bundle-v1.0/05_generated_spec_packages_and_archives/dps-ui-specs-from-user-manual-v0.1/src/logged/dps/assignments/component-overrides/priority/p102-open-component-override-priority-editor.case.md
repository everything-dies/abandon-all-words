# Open Component Override priority editor

- Source manual: DPS User Manual
- Source slide: 102
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Open the priority editor for component overrides.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Select a component override.
- Click Edit Priority.

## Expected visible behavior

- The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler hints

- Intent candidate: `assignments.component.overrides.priority.open`
- Source page metadata: `manual.dps.page.102`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
