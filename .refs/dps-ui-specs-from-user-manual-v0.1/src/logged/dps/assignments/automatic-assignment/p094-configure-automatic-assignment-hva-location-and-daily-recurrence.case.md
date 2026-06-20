# Configure Automatic Assignment HVA, location, and daily recurrence

- Source manual: DPS User Manual
- Source slide: 94
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Configure HVA, customer location, and daily time recurrence for an Automatic Assignment.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- When conditions are active, select a High Value Action if required.
- When customer location is active, select a location in the Customer Location tab.
- When time recurrence is active, select Repeat Daily.
- Set the daily Start Time and End Time.

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `assignments.automatic.assignment.configure`
- Source page metadata: `manual.dps.page.094`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
