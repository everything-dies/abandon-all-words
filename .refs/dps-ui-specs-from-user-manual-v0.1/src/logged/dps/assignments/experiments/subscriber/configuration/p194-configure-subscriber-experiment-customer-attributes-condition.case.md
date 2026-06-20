# Configure Subscriber Experiment customer attributes condition

- Source manual: DPS User Manual
- Source slide: 194
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Configure and save a Subscriber Experiment.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Under Conditions, add the Customer Attributes parameter.
- Select one or more attributes.
- Select Range or Exact.
- Fill From and To values, or fill the exact value.
- Select values to target.
- Check Include Null Values if users with no attribute value should be included.

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `assignments.experiments.subscriber.configure`
- Source page metadata: `manual.dps.page.194`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
