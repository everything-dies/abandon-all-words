# Save Automatic Assignment and order priorities

- Source manual: DPS User Manual
- Source slide: 96
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Save an Automatic Assignment and adjust condition priority order.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- If necessary, create another priority with Add Condition.
- Drag priorities into the desired order.
- Verify that priorities at the top take precedence.
- Save the automatic assignment.

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `assignments.automatic.assignment.save`
- Source page metadata: `manual.dps.page.096`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
