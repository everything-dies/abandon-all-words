# Add Automatic Assignment condition parameters

- Source manual: DPS User Manual
- Source slide: 93
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Add location and time-based condition parameters to an Automatic Assignment.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- (optional) Add Condition if ASA requires a configuration conditioned by location and/or time
- (if condition is active) In the 'Priority' tab, select a component to associate with the condition(s)
- (if condition is active) Add Parameter to add Customer Location and/or Time Recurrence condition(s) Warning:It is possible to add multiple Time Recurrence parameters for detailed time-related configurations

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `assignments.automatic.assignment.add`
- Source page metadata: `manual.dps.page.093`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
