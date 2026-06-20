# Vendor group filter vocabulary

- Source manual: DPS User Manual
- Source slide: 36
- Source type: context
- Runtime candidate: no - external or contextual
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Define the vendor filter names that can be used when creating assignments and experiments.

## Source spec

For this folder and its descendants, the compiler may use the following inherited vocabulary or constraints unless a child fragment explicitly overrides them.

- Available filters include AB Test, Activation Date, Chain ID, Chain name, Customer Types, Delivery Types, Key Account, Marketing Tag, Name, Tags, Vendor IDs, Vertical Type, Zone IDs, and Zone Names.
- Do not use Price Scheme IDs because it is deprecated.

## Expected visible behavior

- The compiler can resolve this vocabulary or constraint when descendant case files reference it.

## Compiler hints

- Intent candidate: `assignments.vendor.filters.vendor`
- Source page metadata: `manual.dps.page.036`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
