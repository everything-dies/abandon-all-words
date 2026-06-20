# Inspect DPS Validator output

- Source manual: DPS User Manual
- Source slide: 224
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Inspect fee details, assignment origins, IDs, and JSON after validator calculation.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Run the validator calculation.
- Review Delivery Fee, Service Fee, and Minimum Order Value sections.
- Review the assignments that contributed each fee.
- Review any applied Payment Method Fee override.
- Click each displayed ID to open its setup.
- Open or download the attached JSON for detailed information.

## Expected visible behavior

- Fee details, contributing assignments, IDs, and JSON are visible after calculation.

## Compiler hints

- Intent candidate: `validate.validator.inspect`
- Source page metadata: `manual.dps.page.224`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
