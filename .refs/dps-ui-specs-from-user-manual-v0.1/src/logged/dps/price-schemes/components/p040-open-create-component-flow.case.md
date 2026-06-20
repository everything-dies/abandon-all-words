# Open create component flow

- Source manual: DPS User Manual
- Source slide: 40
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Open the create-new-component form for a selected component type.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Open Price Schemes.
- Open Components.
- Choose the component type of interest.
- Create a new component.

## Expected visible behavior

- The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler hints

- Intent candidate: `price.schemes.components.open`
- Source page metadata: `manual.dps.page.040`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
