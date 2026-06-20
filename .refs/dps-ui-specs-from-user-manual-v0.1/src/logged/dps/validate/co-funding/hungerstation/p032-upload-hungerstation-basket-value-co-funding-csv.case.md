# Upload HungerStation basket-value co-funding CSV

- Source manual: DPS User Manual
- Source slide: 32
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Upload a basket-value co-funding CSV from the Validate tab.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Open the Validate tab.
- Open the Co-Funding menu.
- Download the template CSV.
- Fill the CSV fields and save the file.
- Choose the saved CSV file.
- Upload the CSV file when the file is complete and loaded properly.

## Expected visible behavior

- The visible UI state matches the described user action.

## Compiler hints

- Intent candidate: `validate.co.funding.hungerstation.upload`
- Source page metadata: `manual.dps.page.032`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
