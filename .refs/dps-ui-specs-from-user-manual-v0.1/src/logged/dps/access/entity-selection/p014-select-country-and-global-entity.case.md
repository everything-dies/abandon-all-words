# Select country and Global Entity

- Source manual: DPS User Manual
- Source slide: 14
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Select the country and Global Entity that will own subsequent DPS configurations.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Select the country of interest from the Country dropdown menu.
- Select the Global Entity ID from the top-right dropdown menu.
- Confirm that subsequent Price Scheme, Campaign, Automatic Assignment, Experiment, Subscription, and Optimization changes are associated with the selected Global Entity.

## Expected visible behavior

- The DPS dashboard, selected portal page, or selected entity state is visible.

## Compiler hints

- Intent candidate: `access.entity.selection.select`
- Source page metadata: `manual.dps.page.014`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
