# Subscriptions (3/6)

- Source manual: DPS User Manual
- Source slide: 127
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Configure and save a Subscription Rule.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- When customer location is active, select a location in the Customer Location tab.
- When time recurrence is active, select Repeat Daily.
- Set Start Time and End Time for the daily configuration.

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `assignments.subscriptions.subscriptions`
- Source page metadata: `manual.dps.page.127`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
