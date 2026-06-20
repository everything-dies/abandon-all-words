# Select Minimum Order Value type

- Source manual: DPS User Manual
- Source slide: 48
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Choose the Minimum Order Value type before configuring the component.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Open the Minimum Order Value component create form.
- Open the MOV Type selector.
- Choose one MOV type: Drive Distance Dependent, Drive Time Dependent, Fleet Delay Dependent, or Flat MOV.
- Confirm that the form displays the fields for the selected MOV type.

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `price.schemes.components.minimum.order.value.select`
- Source page metadata: `manual.dps.page.048`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
