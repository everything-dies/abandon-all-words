# Edit Vendor filter and open details

- Source manual: DPS User Manual
- Source slide: 220
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Edit vendor filters and open details from the Vendors table.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Edit a filter if its values need to change.
- Add another filter if needed.
- Open a vendor details row.
- Click the three-vertical-points menu to display assignment, scheme, and component details.

## Expected visible behavior

- The Vendors table updates to show the requested vendor details, assignments, schemes, or components.

## Compiler hints

- Intent candidate: `validate.vendors.edit`
- Source page metadata: `manual.dps.page.220`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
