# Implementation Backlog

This backlog is structured as issue-ready work items. Each item includes outcome, implementation notes, and acceptance criteria.

## Epic 1: Project scaffold

### MVP-001: Create TypeScript workspace

Outcome:

```text
A clean TypeScript workspace exists with plugin package and example DPS app.
```

Tasks:

```text
- Create `package.json`.
- Create `pnpm-workspace.yaml` or npm workspace configuration.
- Create `tsconfig.base.json` with strict mode.
- Create `packages/vite-plugin-human-specs`.
- Create `examples/dps-demo`.
- Add Vitest.
- Add Playwright.
- Add Cucumber-JS.
```

Acceptance criteria:

```text
- `pnpm install` succeeds.
- `pnpm build` succeeds.
- `pnpm test` succeeds with one placeholder test.
```

### MVP-002: Add plugin entry point

Outcome:

```text
The Vite plugin can be imported and installed in `vite.config.ts`.
```

Tasks:

```text
- Export `humanSpecs()` from `src/index.ts`.
- Implement minimal plugin object.
- Add plugin options schema.
- Add smoke test for plugin creation.
```

Acceptance criteria:

```text
- Example Vite config imports plugin.
- Plugin `name` is `vite-plugin-human-specs`.
```

## Epic 2: Source discovery

### MVP-003: Discover source files

Outcome:

```text
The compiler discovers `_context.spec.md` and `*.case.md` files at arbitrary depth.
```

Tasks:

```text
- Implement `scan.ts` using `fast-glob`.
- Normalize paths to POSIX-style relative paths.
- Add ignore patterns for generated output and node_modules.
- Add unit tests with nested fixtures.
```

Acceptance criteria:

```text
- Discovers all expected files.
- Ignores generated folders.
- Produces deterministic sorted order.
```

### MVP-004: Build source graph

Outcome:

```text
The compiler understands parent directories and which context files apply to which case files.
```

Tasks:

```text
- Build directory tree from discovered files.
- Associate case files with ancestor context files.
- Preserve order from root to leaf.
```

Acceptance criteria:

```text
- A case five levels deep receives five context candidates in correct order.
```

## Epic 3: Markdown parsing

### MVP-005: Parse source documents

Outcome:

```text
Markdown source is converted into title and statements with source locations.
```

Tasks:

```text
- Implement minimal parser using line-based parsing first.
- Extract first H1 as title.
- Extract non-empty paragraph lines and bullets as statements.
- Ignore fenced code blocks.
- Preserve line numbers.
```

Acceptance criteria:

```text
- Parses context examples.
- Parses case examples.
- Keeps quoted labels intact.
```

## Epic 4: Context model

### MVP-006: Parse context statements

Outcome:

```text
Known human-language context statements become typed context operations.
```

Initial patterns:

```text
All cases under this folder start as a logged-in user.
Use the staging environment unless a child folder says otherwise.
Use a DPS write persona.
Use a DPS read-only persona.
Select an active Global Entity before editing DPS configuration.
Do not run these cases against production.
Do not mutate application data.
For this folder only, use a public visitor instead of a logged-in user.
For this case only, use read-only access instead of write access.
Override the environment to staging.
```

Acceptance criteria:

```text
- Each pattern produces a typed operation.
- Unknown context statement produces HS000.
```

### MVP-007: Resolve inherited context

Outcome:

```text
Each case has a resolved context from its ancestor chain.
```

Tasks:

```text
- Implement single-value properties.
- Implement accumulated properties.
- Implement explicit override rule.
- Record context chain in output.
```

Acceptance criteria:

```text
- Inheritance works root-to-leaf.
- Explicit override works.
- Silent high-risk override fails with HS020.
```

## Epic 5: Controlled vocabulary

### MVP-008: Implement interaction patterns

Outcome:

```text
Common UI micro-story lines compile to typed intents.
```

Initial patterns:

```text
Open {surface}.
Choose {option}.
Create a new component.
Fill "{field}" with "{value}".
Fill "{field}" with a unique value like "{seed}".
Leave "{field}" empty.
Check "{label}".
Uncheck "{label}".
Press "{button}".
Save the component.
The saved confirmation should appear.
A required field validation should appear for "{field}".
The {table} table should contain {value}.
The {table} table should not contain {value}.
```

Acceptance criteria:

```text
- All initial patterns compile.
- Raw CSS selector phrase fails with HS100 or HS000.
- Suggestions are provided for common synonyms.
```

### MVP-009: Add optional `compromise` candidate extractor

Outcome:

```text
The compiler can use custom domain tags for better suggestions without relying on NLP for final behavior.
```

Tasks:

```text
- Add custom tags: DomainVerb, DomainEntity, UiControl, DpsSurface.
- Add words: Delivery Fee, Minimum Order Value, Campaign, Vendor, Validator.
- Use extraction only for diagnostics and suggestions.
```

Acceptance criteria:

```text
- Unknown phrase `Approve Delivery Fee` reports unsupported verb/entity instead of generic unknown.
```

## Epic 6: Capability matrix and macros

### MVP-010: Load compiler catalog

Outcome:

```text
The compiler loads and validates a catalog of entities, aliases, capabilities, macros, and locators.
```

Tasks:

```text
- Define Zod schema.
- Load JSON catalog.
- Resolve aliases.
- Validate duplicate aliases.
```

Acceptance criteria:

```text
- Invalid catalog fails with clear error.
- Alias resolution works for Delivery Fee / DF.
```

### MVP-011: Implement macro registry

Outcome:

```text
Typed intents can expand into leaf execution nodes.
```

Tasks:

```text
- Create macro interface.
- Register built-in macros.
- Detect macro cycles.
- Emit macro expansion trace in plan JSON.
```

Acceptance criteria:

```text
- `Create a flat Delivery Fee component` expands to navigation/fill/check/save/assert nodes.
```

## Epic 7: Artifact generation

### MVP-012: Generate plan JSON

Outcome:

```text
Every valid case generates a deterministic execution plan JSON file.
```

Acceptance criteria:

```text
- Plan includes source file, title, context chain, intents, nodes, tags.
- Snapshot test is stable.
```

### MVP-013: Generate readable Gherkin

Outcome:

```text
Every valid case generates a readable `.feature` file.
```

Acceptance criteria:

```text
- Generated feature parses with Cucumber.
- Tags are generated from resolved context.
- Steps map to support definitions.
```

### MVP-014: Generate manifest and diagnostics

Outcome:

```text
Build output includes `manifest.json` and `diagnostics.json`.
```

Acceptance criteria:

```text
- Manifest lists all compiled cases.
- Diagnostics include source references.
```

## Epic 8: Runtime

### MVP-015: Implement Cucumber World

Outcome:

```text
Cucumber scenarios have access to Playwright page, context, plan runner, and scenario state.
```

Acceptance criteria:

```text
- World loads a plan by case ID.
- World stores aliases and created entities.
```

### MVP-016: Implement leaf routines

Outcome:

```text
The runtime can execute generic UI actions and assertions.
```

Initial routines:

```text
nav.open
nav.choose
ui.press
ui.fill
ui.fillUnique
ui.check
ui.uncheck
component.save
assert.notification
assert.validation
assert.tableContains
assert.tableNotContains
```

Acceptance criteria:

```text
- Leaf routines use Playwright locators, not raw source selectors.
```

## Epic 9: Demo app

### MVP-017: Build fake DPS dashboard

Outcome:

```text
A minimal accessible fake DPS UI exists for POC execution.
```

Acceptance criteria:

```text
- Create flat Delivery Fee flow can be executed.
- Required name validation appears.
- Saved row appears in table.
- Save comment prompt appears.
- DPS Validator output sections appear.
```

## Epic 10: E2E proof

### MVP-018: Run 5 generated specs end-to-end

Outcome:

```text
Five human-written specs compile and execute via generated Gherkin/Cucumber/Playwright.
```

Cases:

```text
1. Create flat Delivery Fee component.
2. Required Delivery Fee component name validation.
3. Create distance-based Delivery Fee component with intervals.
4. Save comment prompt after component save.
5. DPS Validator output appears after calculation.
```

Acceptance criteria:

```text
- All five pass in CI/local.
- Intent, macro, and locator details are visible in plan output.
```

