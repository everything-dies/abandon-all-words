# Create Basket Value delivery deal component

- Source manual: DPS User Manual
- Source slide: 63
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Create a Basket Value based delivery deal component.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Set a meaningful Base Component Name
- Define Basket Value ranges and associate each range to a Delivery Fee Surcharge/Discount
- Add More Values if more range(s) is (are) needed
- Remove to drop a range and its associated Surchage/Discount
- Save the component configuration

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `price.schemes.components.basket.value.create`
- Source page metadata: `manual.dps.page.063`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
