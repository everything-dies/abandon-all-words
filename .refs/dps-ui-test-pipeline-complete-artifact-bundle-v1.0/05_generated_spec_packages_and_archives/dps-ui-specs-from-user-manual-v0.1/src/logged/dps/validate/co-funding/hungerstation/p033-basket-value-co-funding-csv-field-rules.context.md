# Basket-value co-funding CSV field rules

- Source manual: DPS User Manual
- Source slide: 33
- Source type: context
- Runtime candidate: no - external or contextual
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Define the CSV vocabulary and constraints used by basket-value co-funding upload specs.

## Source spec

For this folder and its descendants, the compiler may use the following inherited vocabulary or constraints unless a child fragment explicitly overrides them.

- CSV rows may identify vendors by vendor_id or chain_id.
- Start date and end date use YYYY-MM-DD and are inclusive.
- Basket value minimum and maximum thresholds are inclusive.
- Funding amount values are numeric with two possible decimals.
- Campaign, incentive experiment, and subscription IDs connect the row to the target assignment.
- The same campaign or subscription must not overlap date ranges for the same vendor or chain.

## Expected visible behavior

- The compiler can resolve this vocabulary or constraint when descendant case files reference it.

## Compiler hints

- Intent candidate: `validate.co.funding.hungerstation.basket`
- Source page metadata: `manual.dps.page.033`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
