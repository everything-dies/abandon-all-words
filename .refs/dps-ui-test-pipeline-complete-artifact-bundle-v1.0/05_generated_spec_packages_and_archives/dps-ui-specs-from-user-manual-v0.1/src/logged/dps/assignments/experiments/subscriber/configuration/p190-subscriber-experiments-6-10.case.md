# Subscriber Experiments (6/10)

- Source manual: DPS User Manual
- Source slide: 190
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Configure and save a Subscriber Experiment.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- When time recurrence is active, select Repeat Weekly.
- Toggle All Day on for a full-day configuration, or off for time-of-day adjustments.
- If All Day is off, set Start Time and End Time.
- Select the days of the week in Repeat on.

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `assignments.experiments.subscriber.subscriber`
- Source page metadata: `manual.dps.page.190`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
