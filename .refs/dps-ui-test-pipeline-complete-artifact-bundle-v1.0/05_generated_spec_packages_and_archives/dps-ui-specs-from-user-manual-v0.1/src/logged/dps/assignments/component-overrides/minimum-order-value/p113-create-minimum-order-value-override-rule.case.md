# Create Minimum Order Value Override rule

- Source manual: DPS User Manual
- Source slide: 113
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Create a Minimum Order Value Override rule.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Set a meaningful Minimum Order Value Override Rule Name
- (optional) Set a Priority to the Override
- Add Filter to select the vendor(s) to be associated with the Override
- Save the Minimum Order Value Override

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `assignments.component.overrides.minimum.order.value.create`
- Source page metadata: `manual.dps.page.113`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
