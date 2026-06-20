# Open DPS Dashboard from staging Ops Portal

- Source manual: DPS User Manual
- Source slide: 13
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Open the DPS Dashboard from staging and choose a Global Entity.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Open the DH Ops Portal.
- Click "Dynamic Pricing Service Dashboard".
- When DPS opens, select the Entity ID from the top-right dropdown.
- For Woowa staging, open the Woowa staging entry.
- Ignore country selection in staging and use the Global entity dropdown.

## Expected visible behavior

- The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler hints

- Intent candidate: `access.staging.open`
- Source page metadata: `manual.dps.page.013`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
