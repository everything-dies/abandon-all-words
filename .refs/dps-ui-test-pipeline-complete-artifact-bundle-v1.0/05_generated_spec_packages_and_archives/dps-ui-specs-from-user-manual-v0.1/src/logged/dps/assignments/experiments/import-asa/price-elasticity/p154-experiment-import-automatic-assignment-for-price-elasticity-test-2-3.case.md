# Experiment: Import Automatic Assignment for Price Elasticity test (2/3)

- Source manual: DPS User Manual
- Source slide: 154
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Complete ASA import settings for a price elasticity test.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Set up the percentage for each Variant as a ratio of Control
- Click Continue To Rounding Logic

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `assignments.experiments.import.asa.price.elasticity.experiment`
- Source page metadata: `manual.dps.page.154`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
