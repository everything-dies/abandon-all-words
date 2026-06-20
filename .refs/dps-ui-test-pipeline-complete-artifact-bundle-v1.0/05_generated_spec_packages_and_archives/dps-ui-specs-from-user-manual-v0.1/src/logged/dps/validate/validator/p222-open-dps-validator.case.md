# Open DPS Validator

- Source manual: DPS User Manual
- Source slide: 222
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Open the DPS Validator and reach the input form.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Open the Validate tab.
- Click Validator.
- Add Customer, Subscription, and Order Details.

## Expected visible behavior

- The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler hints

- Intent candidate: `validate.validator.open`
- Source page metadata: `manual.dps.page.222`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
