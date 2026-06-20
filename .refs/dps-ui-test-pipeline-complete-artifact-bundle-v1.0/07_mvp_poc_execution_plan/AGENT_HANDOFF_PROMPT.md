# Agent Handoff Prompt for Claude / Gemini

Copy this prompt into Claude or Gemini when starting the implementation.

```text
You are implementing a TypeScript proof of concept for a human-friendly UI test authoring system.

Read these files first from the provided artifact bundle:

1. 07_mvp_poc_execution_plan/MVP_EXECUTION_PLAN.md
2. 07_mvp_poc_execution_plan/TECHNICAL_DECISIONS_SUMMARY.md
3. 00_START_HERE/primary-strategy-latest.md
4. 00_START_HERE/dps-scenario-living-document-latest.md
5. 00_START_HERE/vocabulary-map-latest.md
6. 00_START_HERE/canonical-step-catalog-latest.csv
7. 00_START_HERE/compiler-catalog-draft-latest.json

Goal:
Build a proof of concept Vite plugin that compiles human-written UI test specs into generated Gherkin, Cucumber-JS support, and Playwright execution plans.

Core architecture:
- Author source files are human-language Markdown files.
- Folder-level `_context.spec.md` files provide inheritable human-language context.
- Case-level `*.case.md` files describe concrete UI micro-stories.
- The Vite plugin traverses all nested folders, parses source, resolves inherited context, requires explicit overrides for high-risk context changes, normalizes controlled language, resolves typed intents, expands macros, and emits generated artifacts.
- Generated Gherkin is a compatibility target for Cucumber-JS, not the preferred authoring surface.
- Playwright execution must use leaf routines and locator catalogs. Do not expose raw CSS selectors in human-written specs.

Build this in phases:
1. Scaffold a TypeScript workspace.
2. Implement file discovery for `_context.spec.md` and `*.case.md`.
3. Implement Markdown parsing with source locations.
4. Implement context parsing and inheritance.
5. Implement explicit override diagnostics.
6. Implement controlled UI vocabulary patterns.
7. Generate execution plans as JSON.
8. Generate readable Gherkin.
9. Implement generic Cucumber step definitions.
10. Implement Playwright leaf routines against a small fake DPS demo app.
11. Add 5 representative DPS-flavored examples.
12. Add diagnostics and snapshot tests.

Do not overbuild:
- Do not implement arbitrary NLP.
- Do not connect to real DPS staging first.
- Do not hand-write hundreds of specific Cucumber steps.
- Do not make YAML or TypeScript config the author-facing context format.
- Do not use raw DOM/CSS selectors in author specs.

First milestone:
Compile one case:
`examples/dps-demo/specs/logged/dps/price-schemes/components/delivery-fee/create-flat-delivery-fee.case.md`
with ancestor `_context.spec.md` files into:
- one `.feature` file,
- one `.plan.json` file,
- a manifest,
- a diagnostics file,
then run it with Cucumber-JS and Playwright against a fake accessible DPS page.

Use strict TypeScript, Vitest unit tests, and snapshot tests for generated artifacts.

When uncertain, prefer deterministic compiler behavior over clever natural-language inference.
```

## First coding task

Start with this concrete task:

```text
Create a new TypeScript project named `dps-human-spec-poc` with a package `packages/vite-plugin-human-specs` and an example app `examples/dps-demo`. Add the file tree from `MVP_EXECUTION_PLAN.md`, then implement file discovery and a test that proves deeply nested context and case files are discovered.
```

## Expected first commit

```text
feat: scaffold human spec compiler workspace

- add TypeScript workspace
- add Vite plugin package
- add DPS demo example package
- add file discovery for context and case specs
- add unit tests for nested discovery
```

