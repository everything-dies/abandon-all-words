# Configure Price Elasticity rounding logic

- Source manual: DPS User Manual
- Source slide: 155
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Complete ASA import settings for a price elasticity test.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Select Round Logic Rule to be applied on Variants based on the percentage defined in the previous steps
- Set Minimum and Maximum: result values located out of the set scope, will round to the closest Minimum or Maximum
- Select the Rounding Resolution: the result value will be rounded towards the set Rounding Resolution
- Set Post-Rounding Reduction: a value applied as a subtraction to the result value
- Click Import Variations once setup is complete

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `assignments.experiments.import.asa.price.elasticity.configure`
- Source page metadata: `manual.dps.page.155`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
