# Fill DPS Validator inputs

- Source manual: DPS User Manual
- Source slide: 223
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Fill customer, subscription, and order details in DPS Validator.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Fill customer longitude and latitude.
- Optionally fill timestamp.
- Optionally fill User ID.
- Optionally fill Customer ID.
- Set whether the customer is a subscriber.
- Enter or select a vendor.
- Fill Basket Value.
- Optionally select Delivery Type.
- Optionally fill Schedule Delivery Time.
- Optionally select Conditions.

## Expected visible behavior

- The Validator form or result area is visible and accepts the requested inputs.

## Compiler hints

- Intent candidate: `validate.validator.fill`
- Source page metadata: `manual.dps.page.223`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
