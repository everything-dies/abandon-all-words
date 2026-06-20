# Campaigns (1/7)

- Source manual: DPS User Manual
- Source slide: 136
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Configure and save a Campaign.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- When the configuration is ready, do not forget to toggle Activate Campaign ON
- Set a meaningful Campaign Name
- (optional) Set a Priority to the Campaign
- Set Start Date and End Date for defining the duration of the campaign
- (optional) Add Parameter if the campaign is based on HVA, Customer Location and/or Time Recurrence

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `assignments.campaigns.campaigns`
- Source page metadata: `manual.dps.page.136`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
