# Open component requirements matrix for scheme assignments

- Source manual: DPS User Manual
- Source slide: 88
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Open the matrix that explains which components are required by each scheme assignment.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- In DPS select settings on top left corner that is before the global entity id.
- This provides a clear overview of the requirements of each component (columns) within all scheme assignments (rows). It's a helpful reference when creating or reviewing scheme assignments.

## Expected visible behavior

- The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler hints

- Intent candidate: `assignments.component.requirements.open`
- Source page metadata: `manual.dps.page.088`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
