# Create Priority Fee Override rule

- Source manual: DPS User Manual
- Source slide: 107
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Create a Priority Fee Override rule.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Set a meaningful Priority Fee Override Rule Name
- (optional) Set a Priority to the Override
- Add Filter to select the vendor(s) to be associated with the Override
- Save the Priority Fee Override

## Expected visible behavior

- The reordered priority list remains visible after saving.

## Compiler hints

- Intent candidate: `assignments.component.overrides.priority.fee.create`
- Source page metadata: `manual.dps.page.107`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
