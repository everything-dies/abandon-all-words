# DPS UI specs extracted from User Manual

Generated from `DPS User Manual (1).pdf`.

This package is a first-pass source-spec extraction for the Vite-plugin direction discussed in the primary strategy document. It treats human-language files as the authoring source, while Gherkin/Cucumber/Playwright artifacts remain generated compatibility targets.

## Contents

- `118` case files (`*.case.md`)
- `3` context/vocabulary files (`*.context.md`)
- `114` case files marked as DPS runtime candidates
- `src/**/_context.spec.md` inherited human-language context fragments
- `SPEC_INDEX.md`, `SPEC_INDEX.csv`, and `manifest.json`

## Inclusion rule

A slide was included when it described visible interaction with DPS or closely related setup needed to use DPS. Concept-only, glossary, support, and pure explanatory slides were excluded unless they provided useful vocabulary for descendant specs.

External access-request and Meal For One request flows are included under `src/external`, but they are marked as non-runtime candidates because they are not ordinary DPS Dashboard UI tests.

## Authoring model

Each source file is intentionally human friendly. Example: a case says `Fill "Base Component Name" with a unique value` rather than exposing selectors. The compiler should resolve that sentence through the taxonomy, macro catalog, selector catalog, and fixture catalog.

## Naming note

The current filenames are stable extraction names based on manual page number and slide title. They can later be renamed to the final DSL extension once the Vite plugin format is settled.
