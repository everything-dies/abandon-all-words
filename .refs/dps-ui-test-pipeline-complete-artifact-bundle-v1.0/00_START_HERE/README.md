# DPS UI Test Pipeline Artifact Bundle v1.0

This bundle groups the user-facing artifacts created during the strategy/design conversation for the proposed human-friendly UI test authoring system.

The core idea is now:

```text
human-written folder context fragments + human-written case specs
  -> Vite plugin traversal and AST/macro compilation
  -> inherited and explicitly-overridden context model
  -> controlled UI interaction vocabulary
  -> generated canonical Gherkin / Cucumber-JS support code / Playwright execution plans
  -> deterministic browser automation and health-check reporting
```

## Start here

Read these files in this order:

1. `../07_mvp_poc_execution_plan/MVP_EXECUTION_PLAN.md`
2. `../07_mvp_poc_execution_plan/AGENT_HANDOFF_PROMPT.md`
3. `../00_START_HERE/primary-strategy-latest.md`
4. `../00_START_HERE/dps-scenario-living-document-latest.md`
5. `../00_START_HERE/vocabulary-map-latest.md`
6. `../00_START_HERE/canonical-step-catalog-latest.csv`
7. `../00_START_HERE/compiler-catalog-draft-latest.json`

## What's included

| Folder | Purpose |
| --- | --- |
| `00_START_HERE` | Shortcuts to the latest documents and catalogs. |
| `01_primary_strategy_living_document` | All versions of the primary strategy document, v0.1 through v0.9. |
| `02_dps_scenario_living_document` | All versions of the DPS-specific scenario companion document. |
| `03_stakeholder_human_written_specs` | Stakeholder-facing human-written spec samples generated from the DPS manual. |
| `04_vocabulary_language_and_compiler_catalogs` | Vocabulary maps, canonical step catalogs, compiler catalog drafts, and language-map docs. |
| `05_generated_spec_packages_and_archives` | Earlier generated spec packages and archives, kept for traceability. |
| `06_source_material` | Source manual provided by the user. |
| `07_mvp_poc_execution_plan` | Detailed implementation plan, agent prompt, backlog, architecture decisions, and validation checklist. |
| `98_generation_scripts_for_traceability` | Python generation scripts used to produce earlier artifacts. These are not the proposed product implementation. |

## Latest-source-of-truth artifacts

| Artifact | File |
| --- | --- |
| Primary strategy | `00_START_HERE/primary-strategy-latest.md` |
| DPS scenario companion | `00_START_HERE/dps-scenario-living-document-latest.md` |
| Stakeholder human-written spec samples | `00_START_HERE/stakeholder-human-written-specs-latest.zip` |
| Vocabulary map | `00_START_HERE/vocabulary-map-latest.md` |
| Canonical step catalog | `00_START_HERE/canonical-step-catalog-latest.csv` |
| Compiler catalog draft | `00_START_HERE/compiler-catalog-draft-latest.json` |
| MVP plan | `07_mvp_poc_execution_plan/MVP_EXECUTION_PLAN.md` |

## Notes for a coding agent

The generation scripts in `98_generation_scripts_for_traceability` are historical scripts used to create this bundle's design artifacts. They are not intended to become the final Vite plugin.

The implementation should be created as a clean TypeScript project. Treat the Markdown, JSON, and CSV artifacts as product/design input and fixture data.

## Terminology

| Term | Meaning |
| --- | --- |
| Human context fragment | A folder-level human-language file that contributes inherited context to all descendant cases. |
| Human case spec | A concrete UI micro-story written in controlled natural language. |
| Vite plugin compiler | The build-time system that discovers files, resolves inherited context, normalizes language, expands macros, and emits generated artifacts. |
| Generated Gherkin | Compatibility output for Cucumber-JS. This is generated, not the preferred authoring surface. |
| Execution plan | Deterministic JSON/TS plan consumed by Playwright runtime routines. |
| Macro | Build-time expansion from a high-level intent to a sequence of validated leaf routines. |

