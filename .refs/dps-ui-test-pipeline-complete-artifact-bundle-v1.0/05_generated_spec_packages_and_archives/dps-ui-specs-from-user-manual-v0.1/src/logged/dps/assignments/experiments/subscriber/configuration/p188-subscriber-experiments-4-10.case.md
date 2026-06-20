# Subscriber Experiments (4/10)

- Source manual: DPS User Manual
- Source slide: 188
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Configure and save a Subscriber Experiment.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Add a filter for vendors.
- Fill values according to the selected filter type.
- Optionally add a parameter for HVA, Customer Location, or Time Recurrence.
- If Customer Location is active, select customer locations.
- Select Co-Funding Mode: Uniform Across Variants or Inherit Vendor Level Co-Funding.

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `assignments.experiments.subscriber.subscriber`
- Source page metadata: `manual.dps.page.188`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
