# Campaigns (2/7)

- Source manual: DPS User Manual
- Source slide: 137
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Configure and save a Campaign.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- (if condition is active) Select a Location in the Customer Location tab if the Parameter is active
- (if condition is active) Select Repeat Daily for configuring Time Recurrence that happens on a constant daily basis
- (if condition is active) Set a Start Time and a End Time for the Daily configuration

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `assignments.campaigns.campaigns`
- Source page metadata: `manual.dps.page.137`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
