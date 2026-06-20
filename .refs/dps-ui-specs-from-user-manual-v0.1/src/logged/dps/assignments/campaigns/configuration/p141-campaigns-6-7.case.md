# Campaigns (6/7)

- Source manual: DPS User Manual
- Source slide: 141
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Configure and save a Campaign.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Select Delivery Fee, Minimum Order Value, or Basket Value Fee components to act as override components for the campaign duration.
- Save the campaign.

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `assignments.campaigns.campaigns`
- Source page metadata: `manual.dps.page.141`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
