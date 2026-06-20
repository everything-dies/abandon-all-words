# Campaigns (5/7)

- Source manual: DPS User Manual
- Source slide: 140
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Configure and save a Campaign.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Add a filter to select vendors associated with the campaign.
- Fill values according to the selected filter type.
- Optionally adjust the co-funding cursor to define the benefit funding share.

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `assignments.campaigns.campaigns`
- Source page metadata: `manual.dps.page.140`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
