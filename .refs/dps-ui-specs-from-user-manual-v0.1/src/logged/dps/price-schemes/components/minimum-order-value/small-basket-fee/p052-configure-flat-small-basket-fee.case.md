# Configure flat Small Basket Fee

- Source manual: DPS User Manual
- Source slide: 52
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Configure a flat Small Basket Fee on a Minimum Order Value component.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Activate the Small Order Fee toggle
- Set a Hard MOV (lowest allowed basket value) and a Soft Small Basket Fee Cap (maximum value that can be added to reach the MOV)

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `price.schemes.components.minimum.order.value.small.basket.fee.configure`
- Source page metadata: `manual.dps.page.052`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
