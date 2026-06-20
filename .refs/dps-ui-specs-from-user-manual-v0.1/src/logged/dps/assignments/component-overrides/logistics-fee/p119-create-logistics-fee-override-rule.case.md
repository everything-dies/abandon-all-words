# Create Logistics Fee Override rule

- Source manual: DPS User Manual
- Source slide: 119
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Create a Logistics Fee Override rule.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Set a meaningful Logistics Fee Override Rule Name
- (optional) Set a Priority to the Override
- Add Filter to select the vendor(s) to be associated with the Override
- (optional) Add Condition for customer according to your needs
- Save the Logistics Fee Override

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `assignments.component.overrides.logistics.fee.create`
- Source page metadata: `manual.dps.page.119`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
