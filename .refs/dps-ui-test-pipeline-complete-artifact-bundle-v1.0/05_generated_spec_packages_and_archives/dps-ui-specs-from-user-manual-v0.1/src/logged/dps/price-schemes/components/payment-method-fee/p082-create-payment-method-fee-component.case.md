# Create Payment Method Fee component

- Source manual: DPS User Manual
- Source slide: 82
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Create a Payment Method Fee component for Cash on Delivery.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Set a meaningful Base Component Name
- Set fee in absolute value for payment method 'Cash on Delivery'
- Save the component configuration

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `price.schemes.components.payment.method.fee.create`
- Source page metadata: `manual.dps.page.082`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
