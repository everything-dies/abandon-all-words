# DPS stakeholder human-spec samples

Generated from `DPS User Manual (1).pdf`.

This package is different from the earlier mechanical extraction. It is intended to show stakeholders what the **human-written source specs** could look like before the Vite plugin compiles them into generated Gherkin, Cucumber glue, and Playwright execution plans.

## What is inside

- `118` stakeholder-facing human spec samples.
- `samples/src/**/_context.spec.md` examples of explicit human-language inherited context.
- `SOURCE_SLIDE_INDEX.csv` mapping each source slide to its sample file.
- `STAKEHOLDER_PREVIEW.md` with all samples in one Markdown document.
- `EXCLUDED_SLIDES.md` explaining why the remaining slides were not converted.

## Authoring style

Each sample is written as visible UI behavior:

- open a page or tab,
- fill a visible field,
- choose a visible option,
- press a visible button,
- verify a notification, row, table, form, drawer, or output section.

The samples intentionally avoid raw selectors, frontend component names, network details, database checks, and arbitrary waits.

## Relationship to the main strategy

Baseline decisions reflected here:

- primary strategy: `ui-test-pipeline-living-strategy-v0.9`;
- DPS scenario companion: `dps-natural-language-scenario-samples-v0.6`;
- author source is controlled human language;
- Gherkin is generated compatibility output;
- inherited context is also human-language source;
- overrides should be explicit;
- specs may describe concrete UI micro-stories without testing implementation details.
