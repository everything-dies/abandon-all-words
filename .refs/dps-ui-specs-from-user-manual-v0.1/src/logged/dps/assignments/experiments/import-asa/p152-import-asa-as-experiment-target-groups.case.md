# Import ASA as Experiment target groups

- Source manual: DPS User Manual
- Source slide: 152
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Import an Automatic Assignment as experiment target groups.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Choose an Automatic Assignment.
- Click Import As.
- Select Automatic Assignment Target Groups.

## Expected visible behavior

- A save confirmation or comment prompt appears when the record is saved.
- The created or updated record appears in the relevant DPS listing table.

## Compiler hints

- Intent candidate: `assignments.experiments.import.asa.import`
- Source page metadata: `manual.dps.page.152`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
