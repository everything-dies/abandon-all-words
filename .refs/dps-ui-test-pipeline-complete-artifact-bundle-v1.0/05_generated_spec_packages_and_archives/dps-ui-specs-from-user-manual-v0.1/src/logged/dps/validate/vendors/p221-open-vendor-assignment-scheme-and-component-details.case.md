# Open vendor assignment, scheme, and component details

- Source manual: DPS User Manual
- Source slide: 221
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Open assignment, scheme, and component details from a vendor validation result.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Review Assignment Type ordered by priority hierarchy.
- Click an Assignment Name to display the vendor assignment.
- Review any displayed condition such as time condition, high value action, or customer location.
- Click a Scheme or Component to display the vendor scheme or component.

## Expected visible behavior

- The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler hints

- Intent candidate: `validate.vendors.open`
- Source page metadata: `manual.dps.page.221`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
