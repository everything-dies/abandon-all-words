# Proof of Concept / MVP Execution Plan

## 1. Mission

Build a proof of concept for a human-friendly UI test authoring system where business stakeholders and QA/product users can write controlled natural-language specs that describe how they use the application. A Vite plugin will compile those specs into the boilerplate required by Cucumber-JS, Gherkin, and Playwright.

The POC should prove that this pipeline is viable:

```text
human source files
  -> Vite plugin discovery
  -> human-language parsing
  -> inherited context resolution
  -> controlled vocabulary normalization
  -> intent resolution
  -> macro expansion
  -> generated Gherkin
  -> generated Cucumber-JS support
  -> Playwright runtime execution
  -> diagnostics and traces
```

The project should not attempt arbitrary English interpretation. It should compile approved, controlled human language deterministically.

## 2. Product thesis

The author-facing API should feel like this:

```text
Create a flat Delivery Fee component.

Open Price Schemes.
Open Components.
Choose Delivery Fee.
Create a new component.
Fill "Base Component Name" with a unique value like "Smoke Flat DF".
Check "Flat Delivery Fee".
Fill "Delivery Fee" with "2.50".
Save the component.

The saved confirmation should appear.
The Delivery Fee table should contain the unique component name.
```

The compiled output may look like this:

```gherkin
@id.dps.price-schemes.components.delivery-fee.flat.create
@area.dps.price-schemes.components.delivery-fee
@persona.dps-write
@env.staging
@tier.p1
Feature: Delivery Fee components

  Scenario: Create a flat Delivery Fee component
    Given I am logged in with DPS write access
    And I use the staging environment
    And I have selected an active Global Entity
    When I open "Price Schemes"
    And I open "Components"
    And I choose "Delivery Fee"
    And I create a new component
    And I fill "Base Component Name" with a unique value like "Smoke Flat DF"
    And I check "Flat Delivery Fee"
    And I fill "Delivery Fee" with "2.50"
    And I save the component
    Then the saved confirmation should appear
    And the "Delivery Fee" table should contain the unique component name
```

But the generated Gherkin is not the main authoring surface. It is a compatibility target for Cucumber-JS.

## 3. Baseline artifacts to read

Use these files from the bundle before starting implementation:

| Priority | File | Why it matters |
| --- | --- | --- |
| 1 | `00_START_HERE/primary-strategy-latest.md` | Full architecture and design decisions. |
| 2 | `00_START_HERE/dps-scenario-living-document-latest.md` | DPS-specific examples and conventions. |
| 3 | `00_START_HERE/vocabulary-map-latest.md` | Controlled vocabulary and grammar strategy. |
| 4 | `00_START_HERE/canonical-step-catalog-latest.csv` | Draft step catalog. |
| 5 | `00_START_HERE/compiler-catalog-draft-latest.json` | Draft compiler catalog and domain map. |
| 6 | `03_stakeholder_human_written_specs/dps-human-written-spec-samples-v0.2` | Human-written source corpus. |
| 7 | `06_source_material/DPS User Manual (1).pdf` | Domain source material. |

## 4. Non-goals for the POC

Do not build these in the first POC:

```text
- A general-purpose natural-language-to-Playwright translator.
- Full coverage of every DPS manual slide.
- Production-grade distributed test scheduling.
- Flaky-test quarantine infrastructure.
- Full UI dashboard for authoring and diagnostics.
- A complete permission/tenant fixture framework.
- Real production data mutation.
- AI-based semantic inference as the primary compiler mechanism.
```

The POC should be boring, deterministic, and inspectable.

## 5. MVP success criteria

The MVP is successful when all of the following are true:

| Capability | Acceptance criterion |
| --- | --- |
| File traversal | The Vite plugin discovers nested `_context.spec.md` and `*.case.md` files at any depth. |
| Context inheritance | A case inherits all relevant ancestor context statements. |
| Explicit overrides | A child context or case can explicitly override inherited persona/environment/auth/mutation mode. |
| Controlled vocabulary | The compiler recognizes a meaningful subset of UI interaction sentences. |
| Diagnostics | Unknown, ambiguous, unsafe, or unsupported sentences fail at compile time with actionable diagnostics. |
| Generated Gherkin | The plugin emits valid `.feature` files for Cucumber-JS. |
| Generated plans | The plugin emits deterministic execution plans for each compiled case. |
| Cucumber glue | Generated support code can route compiled steps to Playwright leaf routines. |
| Playwright runtime | At least 5 representative DPS-flavored source cases execute against a demo app or mocked page fixture. |
| Traceability | Every generated scenario maps back to source file, line number, context chain, and macro expansion. |

## 6. Recommended POC scope

Implement a thin vertical slice.

### 6.1 Supported folder contexts

Support these context concepts first:

```text
logged-in user
public visitor
staging environment
DPS write persona
DPS read-only persona
active Global Entity
safe mutation mode
no production mutation
```

Example context file:

```markdown
# Logged DPS context

All cases under this folder start as a logged-in user.
Use the staging environment unless a child folder says otherwise.
Use a DPS write persona.
Select an active Global Entity before editing DPS configuration.
Do not run these cases against production.
```

Example override:

```markdown
# Public context

For this folder only, use a public visitor instead of a logged-in user.
Do not load stored login state.
Do not mutate application data.
```

### 6.2 Supported case syntax

Support short Markdown files with a title and imperative lines.

Example:

```markdown
# Create a flat Delivery Fee component

Open Price Schemes.
Open Components.
Choose Delivery Fee.
Create a new component.
Fill "Base Component Name" with a unique value like "Smoke Flat DF".
Check "Flat Delivery Fee".
Fill "Delivery Fee" with "2.50".
Save the component.

The saved confirmation should appear.
The Delivery Fee table should contain the unique component name.
```

### 6.3 Supported UI interactions

Support these first:

| Interaction | Example source sentence | Generated behavior |
| --- | --- | --- |
| Navigation | `Open Price Schemes.` | Locate and activate visible nav item. |
| Tab/surface selection | `Open Components.` | Click tab/menu item by accessible name. |
| Entity choice | `Choose Delivery Fee.` | Click visible option or tab. |
| Creation | `Create a new component.` | Press configured create button. |
| Text fill | `Fill "Base Component Name" with "Smoke Flat DF".` | `page.getByLabel(...).fill(...)` or catalog fallback. |
| Unique value fill | `Fill "Base Component Name" with a unique value like "Smoke Flat DF".` | Generate value, store alias in scenario state. |
| Checkbox | `Check "Flat Delivery Fee".` | Locate checkbox by label and check. |
| Save | `Save the component.` | Press Save and handle optional comment prompt. |
| Notification assert | `The saved confirmation should appear.` | Assert toast/notification visible. |
| Table row assert | `The Delivery Fee table should contain the unique component name.` | Assert row visible in named table. |
| Validation assert | `A required field validation should appear for "Base Component Name".` | Assert field-level validation visible. |

### 6.4 Supported macros

Support these macros first:

| Macro | Source phrase | Expansion |
| --- | --- | --- |
| `component.create.flatDeliveryFee` | `Create a flat Delivery Fee component.` | Navigate to components, choose Delivery Fee, create component, set flat mode, fill fee, save, assert row. |
| `component.validate.requiredName` | `Try to save a Delivery Fee component without a name.` | Navigate/create, leave name blank, save, assert validation. |
| `comment.savePrompt` | `When the save-comment prompt appears, write a short reason for the change.` | Detect prompt, fill comment, press Save. |
| `validator.calculate` | `Calculate DPS validation for a vendor and customer address.` | Open Validate/DPS Validator, fill inputs, calculate, assert output sections. |

Macros should be optional sugar. The same behavior should also be expressible as low-level UI lines.

## 7. Proposed repository structure

Create a clean TypeScript workspace. Do not mutate the artifact bundle.

```text
dps-human-spec-poc/
  package.json
  pnpm-workspace.yaml
  tsconfig.base.json
  README.md

  packages/
    vite-plugin-human-specs/
      package.json
      src/
        index.ts
        plugin.ts
        options.ts
        discovery/
          scan.ts
          watch.ts
        parser/
          markdown.ts
          context-parser.ts
          case-parser.ts
          source-map.ts
        language/
          normalize.ts
          compromise-plugin.ts
          patterns.ts
          vocabulary.ts
        resolver/
          context-resolver.ts
          intent-resolver.ts
          capability-matrix.ts
          diagnostics.ts
        macros/
          macro-registry.ts
          expand.ts
          builtins/
            component.ts
            comment.ts
            validator.ts
        generator/
          gherkin-generator.ts
          cucumber-support-generator.ts
          plan-generator.ts
          manifest-generator.ts
          virtual-modules.ts
        runtime/
          world.ts
          plan-runner.ts
          leaf-routines.ts
          locators.ts
          fixtures.ts
        types/
          ast.ts
          context.ts
          intent.ts
          plan.ts
          diagnostics.ts
        testing/
          fixtures.ts
          snapshot.ts

  examples/
    dps-demo/
      package.json
      vite.config.ts
      cucumber.config.ts
      playwright.config.ts
      specs/
        logged/
          _context.spec.md
          dps/
            _context.spec.md
            price-schemes/
              _context.spec.md
              components/
                _context.spec.md
                delivery-fee/
                  _context.spec.md
                  create-flat-delivery-fee.case.md
                  validate-required-name.case.md
            validate/
              dps-validator.case.md
      src-demo-app/
        index.html
        main.ts
        components/
          FakeDpsDashboard.tsx
      generated/
        features/
        plans/
        support/
        manifest.json
        diagnostics.json

  docs/
    authoring-language.md
    generated-artifacts.md
    diagnostics.md
    macro-authoring.md
```

## 8. Suggested package dependencies

Use exact versions after project initialization. Do not rely on unpinned transitive dependencies in CI.

```json
{
  "devDependencies": {
    "@cucumber/cucumber": "latest",
    "@playwright/test": "latest",
    "@types/node": "latest",
    "tsx": "latest",
    "typescript": "latest",
    "vite": "latest",
    "vitest": "latest"
  },
  "dependencies": {
    "compromise": "latest",
    "fast-glob": "latest",
    "github-slugger": "latest",
    "gray-matter": "latest",
    "micromatch": "latest",
    "unist-util-visit": "latest",
    "zod": "latest"
  }
}
```

Notes:

```text
- `gray-matter` is optional. Do not make front matter the main configuration surface.
- `zod` is recommended for catalog and compiler output validation.
- `compromise` is optional for MVP phase 1; deterministic patterns should still work without it.
```

## 9. Vite plugin responsibilities

The Vite plugin should do these jobs:

```text
1. Discover source files.
2. Build an in-memory source graph.
3. Parse context fragments and case specs.
4. Resolve inherited context for every case.
5. Normalize human-language lines.
6. Resolve each line to typed intent.
7. Expand macros into execution nodes.
8. Generate Gherkin files.
9. Generate execution plans.
10. Generate or expose Cucumber support code.
11. Emit diagnostics.
12. Expose virtual modules for dev tooling.
13. Support watch mode and incremental rebuilds.
```

### 9.1 Minimal plugin skeleton

```ts
import type { Plugin, ResolvedConfig } from 'vite';
import { compileHumanSpecs } from './compiler';
import { defaultOptions, type HumanSpecsPluginOptions } from './options';

export function humanSpecs(options: HumanSpecsPluginOptions = {}): Plugin {
  const opts = { ...defaultOptions, ...options };
  let config: ResolvedConfig;
  let lastBuild: Awaited<ReturnType<typeof compileHumanSpecs>> | undefined;

  return {
    name: 'vite-plugin-human-specs',
    enforce: 'pre',

    configResolved(resolved) {
      config = resolved;
    },

    async buildStart() {
      lastBuild = await compileHumanSpecs({ root: config.root, options: opts });
      for (const diagnostic of lastBuild.diagnostics) {
        if (diagnostic.severity === 'error') {
          this.error(formatDiagnostic(diagnostic));
        } else {
          this.warn(formatDiagnostic(diagnostic));
        }
      }
    },

    resolveId(id) {
      if (id === 'virtual:human-specs/manifest') return '\0virtual:human-specs/manifest';
      if (id === 'virtual:human-specs/diagnostics') return '\0virtual:human-specs/diagnostics';
    },

    load(id) {
      if (id === '\0virtual:human-specs/manifest') {
        return `export default ${JSON.stringify(lastBuild?.manifest ?? {}, null, 2)};`;
      }
      if (id === '\0virtual:human-specs/diagnostics') {
        return `export default ${JSON.stringify(lastBuild?.diagnostics ?? [], null, 2)};`;
      }
    },

    async handleHotUpdate(ctx) {
      if (isHumanSpecFile(ctx.file, opts)) {
        lastBuild = await compileHumanSpecs({ root: config.root, options: opts });
        ctx.server.ws.send({ type: 'full-reload' });
      }
    },

    async generateBundle() {
      if (!lastBuild) return;
      for (const artifact of lastBuild.artifacts) {
        this.emitFile({
          type: 'asset',
          fileName: artifact.fileName,
          source: artifact.source,
        });
      }
    },
  };
}
```

## 10. Source model

### 10.1 Context fragment source

A context fragment is a human-language Markdown file named `_context.spec.md`.

Example:

```markdown
# Logged DPS write context

All cases under this folder start as a logged-in user.
Use the staging environment unless a child folder says otherwise.
Use a DPS write persona.
Select an active Global Entity before editing DPS configuration.
Do not run these cases against production.
```

### 10.2 Case source

A case is a human-language Markdown file named `*.case.md`.

Example:

```markdown
# Required Delivery Fee component name validation

Open Price Schemes.
Open Components.
Choose Delivery Fee.
Create a new component.
Leave "Base Component Name" empty.
Press "Save".

A required field validation should appear for "Base Component Name".
The component should not be saved.
```

### 10.3 Parsing rules

For MVP, keep parsing intentionally simple:

```text
- The first level-1 heading is the title.
- Non-empty paragraph lines are candidate source statements.
- Bullet items are candidate source statements.
- Fenced code blocks are ignored unless explicitly marked as examples.
- Links and emphasis are normalized to text.
- Quoted strings are preserved exactly.
- Source locations must preserve file path, line, and column.
```

## 11. TypeScript data model

Use typed intermediate representation. A possible MVP shape:

```ts
export type SourceKind = 'context' | 'case';

export interface SourceDocument {
  kind: SourceKind;
  filePath: string;
  relativePath: string;
  directory: string;
  title: string;
  statements: SourceStatement[];
}

export interface SourceStatement {
  id: string;
  text: string;
  normalizedText: string;
  line: number;
  column: number;
  sourceFile: string;
}

export interface ContextStatement {
  id: string;
  source: SourceStatement;
  operation: 'set' | 'add' | 'remove' | 'override' | 'forbid';
  key:
    | 'auth.state'
    | 'persona'
    | 'environment'
    | 'area'
    | 'globalEntity'
    | 'mutationMode'
    | 'productionSafety'
    | 'fixture'
    | 'capability'
    | 'tag';
  value: string | boolean | string[];
  explicitOverride: boolean;
  scope: 'folder' | 'case';
}

export interface ResolvedContext {
  caseId: string;
  contextChain: string[];
  values: Record<string, unknown>;
  accumulated: Record<string, string[]>;
  overrides: ContextStatement[];
}

export interface Intent {
  id: string;
  source: SourceStatement;
  phase: 'given' | 'when' | 'then' | 'and';
  kind: 'context' | 'navigation' | 'interaction' | 'assertion' | 'macro';
  verb: string;
  entity?: string;
  target?: string;
  value?: string;
  modifiers?: Record<string, unknown>;
}

export interface ExecutionNode {
  id: string;
  type: 'leaf' | 'macro' | 'assertion' | 'guard' | 'fixture' | 'navigation';
  routine: string;
  args: Record<string, unknown>;
  dependsOn: string[];
  sourceIntentId: string;
}

export interface ExecutionPlan {
  id: string;
  title: string;
  sourceFile: string;
  resolvedContext: ResolvedContext;
  intents: Intent[];
  nodes: ExecutionNode[];
  generatedFeatureFile: string;
  tags: string[];
}
```

## 12. Context inheritance and merge rules

### 12.1 Discovery

For each case file, walk from repository root to the case directory and collect all `_context.spec.md` files.

Example path:

```text
specs/logged/dps/price-schemes/components/delivery-fee/create-flat.case.md
```

Context chain:

```text
specs/logged/_context.spec.md
specs/logged/dps/_context.spec.md
specs/logged/dps/price-schemes/_context.spec.md
specs/logged/dps/price-schemes/components/_context.spec.md
specs/logged/dps/price-schemes/components/delivery-fee/_context.spec.md
```

### 12.2 Merge policy

| Property type | Merge rule |
| --- | --- |
| `auth.state` | Single value. Explicit override required. |
| `persona` | Single value. Explicit override required. |
| `environment` | Single value. Explicit override required. |
| `globalEntity` | Single value or fixture binding. Explicit override required. |
| `mutationMode` | Single value. Explicit override required. |
| `productionSafety` | Most restrictive value wins unless explicit allowlisted override exists. |
| `fixtures` | Accumulated set. |
| `capabilities` | Accumulated set. |
| `tags` | Accumulated set. |
| `area` | Derived from path, but explicit local value may override. |

### 12.3 Override grammar

Initial accepted patterns:

```text
For this folder only, use {value} instead of {value}.
For this case only, use {value} instead of {value}.
Override {property} to {value}.
Do not {action}.
Use {value} unless a child folder says otherwise.
All cases under this folder {statement}.
```

Do not allow silent override for high-risk properties.

## 13. Language resolution

### 13.1 Normalize first

Normalize text before pattern matching:

```text
- Trim whitespace.
- Normalize quotes.
- Remove trailing periods for pattern matching.
- Lowercase only the non-quoted parts.
- Preserve quoted labels and values.
- Resolve common synonyms.
```

Example:

```text
Press "Save".
Click "Save".
Hit "Save".
```

Canonical:

```json
{
  "verb": "press",
  "target": "Save"
}
```

### 13.2 Use `compromise` only for candidate extraction

Possible `compromise` use cases:

```text
- Recognize domain nouns such as Delivery Fee, Component, Campaign, Vendor, Validator.
- Recognize verbs such as open, choose, fill, check, save, validate.
- Extract numbers and dates.
- Normalize plural/singular entity names.
- Help suggest corrections for unsupported phrases.
```

Do not let `compromise` decide behavior alone. The catalog must approve the interpretation.

### 13.3 Deterministic pattern examples

```ts
const patterns = [
  {
    id: 'ui.open.surface',
    match: /^open "?(?<target>[^".]+)"?$/i,
    intent: ({ target }) => ({ kind: 'navigation', verb: 'open', target }),
  },
  {
    id: 'ui.fill.field',
    match: /^fill "(?<field>[^"]+)" with "(?<value>[^"]+)"$/i,
    intent: ({ field, value }) => ({ kind: 'interaction', verb: 'fill', target: field, value }),
  },
  {
    id: 'ui.fill.unique',
    match: /^fill "(?<field>[^"]+)" with a unique value like "(?<seed>[^"]+)"$/i,
    intent: ({ field, seed }) => ({ kind: 'interaction', verb: 'fillUnique', target: field, value: seed }),
  },
  {
    id: 'ui.check.checkbox',
    match: /^check "(?<label>[^"]+)"$/i,
    intent: ({ label }) => ({ kind: 'interaction', verb: 'check', target: label }),
  },
  {
    id: 'assert.table.contains',
    match: /^the (?<table>.+) table should contain (?<value>.+)$/i,
    intent: ({ table, value }) => ({ kind: 'assertion', verb: 'containRow', target: table, value }),
  },
];
```

## 14. Capability matrix

The capability matrix decides whether a verb/entity combination is supported.

Example:

```json
{
  "entities": {
    "delivery-fee-component": {
      "aliases": ["Delivery Fee", "DF", "Delivery Fee component"],
      "capabilities": {
        "create.flat": {
          "macro": "component.deliveryFee.createFlat",
          "requiredContext": ["auth.logged", "persona.dps-write", "env.staging"],
          "fixtures": ["globalEntity.active"],
          "unsafeInProduction": true
        },
        "validate.requiredName": {
          "macro": "component.deliveryFee.validateRequiredName",
          "requiredContext": ["auth.logged", "persona.dps-write"],
          "unsafeInProduction": false
        }
      }
    }
  }
}
```

Unsupported examples should fail:

```text
Approve Delivery Fee component.
Delete production campaign without override.
Upload CSV in public visitor context.
```

## 15. Macro expansion

### 15.1 Macro interface

```ts
export interface MacroInput {
  intent: Intent;
  context: ResolvedContext;
  catalog: CompilerCatalog;
}

export interface MacroExpansion {
  nodes: ExecutionNode[];
  diagnostics: Diagnostic[];
}

export interface Macro {
  id: string;
  description: string;
  expand(input: MacroInput): MacroExpansion;
}
```

### 15.2 Example macro

```ts
export const createFlatDeliveryFee: Macro = {
  id: 'component.deliveryFee.createFlat',
  description: 'Create a flat Delivery Fee component and assert it appears in the table.',
  expand({ intent }) {
    const name = intent.modifiers?.nameSeed ?? 'Smoke Flat DF';
    const fee = intent.modifiers?.fee ?? '2.50';

    return {
      diagnostics: [],
      nodes: [
        leaf('nav.open', { target: 'Price Schemes' }),
        leaf('nav.open', { target: 'Components' }),
        leaf('nav.choose', { target: 'Delivery Fee' }),
        leaf('ui.press', { target: 'Create New Component' }),
        leaf('ui.fillUnique', { field: 'Base Component Name', seed: name, alias: 'componentName' }),
        leaf('ui.check', { label: 'Flat Delivery Fee' }),
        leaf('ui.fill', { field: 'Delivery Fee', value: fee }),
        leaf('component.save', { entity: 'delivery-fee-component' }),
        leaf('assert.notification', { kind: 'saved' }),
        leaf('assert.tableContainsAlias', { table: 'Delivery Fee', alias: 'componentName' }),
      ],
    };
  },
};
```

## 16. Generated Gherkin strategy

Two strategies are possible. Implement Strategy A first.

### Strategy A: Readable generated Gherkin

Generate Gherkin steps that remain understandable and map to generic step definitions.

```gherkin
Scenario: Create a flat Delivery Fee component
  Given the compiled context for "dps.delivery-fee.create-flat" is loaded
  When I open "Price Schemes"
  And I open "Components"
  And I choose "Delivery Fee"
  And I create a new component
  And I fill "Base Component Name" with a unique value like "Smoke Flat DF"
  And I check "Flat Delivery Fee"
  And I fill "Delivery Fee" with "2.50"
  And I save the component
  Then the saved confirmation should appear
  And the "Delivery Fee" table should contain the unique component name
```

### Strategy B: Plan-driven generated Gherkin

Generate very small Gherkin that delegates to a plan ID.

```gherkin
Scenario: Create a flat Delivery Fee component
  Given the compiled case "dps.delivery-fee.create-flat" is ready
  When the compiled UI plan is executed
  Then the compiled assertions pass
```

Strategy A is better for stakeholder debugging. Strategy B is simpler mechanically. The MVP should support A, with B available as an option later.

## 17. Cucumber support layer

### 17.1 Custom parameter types

```ts
import { defineParameterType } from '@cucumber/cucumber';

const quoted = /"([^"]+)"/;

defineParameterType({
  name: 'visibleLabel',
  regexp: /[^".]+/,
  transformer: (value: string) => value.trim(),
});

defineParameterType({
  name: 'domainEntity',
  regexp: /component|campaign|assignment|vendor|validator|Delivery Fee|Minimum Order Value/i,
  transformer: (value: string) => catalog.resolveEntity(value),
});
```

### 17.2 Generic step definitions

```ts
import { Given, When, Then } from '@cucumber/cucumber';

Given('the compiled context for {string} is loaded', async function (caseId: string) {
  await this.planRunner.loadContext(caseId);
});

When('I open {string}', async function (target: string) {
  await this.planRunner.runLeaf('nav.open', { target });
});

When('I choose {string}', async function (target: string) {
  await this.planRunner.runLeaf('nav.choose', { target });
});

When('I fill {string} with {string}', async function (field: string, value: string) {
  await this.planRunner.runLeaf('ui.fill', { field, value });
});

When('I fill {string} with a unique value like {string}', async function (field: string, seed: string) {
  await this.planRunner.runLeaf('ui.fillUnique', { field, seed });
});

When('I check {string}', async function (label: string) {
  await this.planRunner.runLeaf('ui.check', { label });
});

Then('the saved confirmation should appear', async function () {
  await this.planRunner.runLeaf('assert.notification', { kind: 'saved' });
});

Then('the {string} table should contain the unique component name', async function (table: string) {
  await this.planRunner.runLeaf('assert.tableContainsAlias', { table, alias: 'componentName' });
});
```

## 18. Playwright runtime layer

### 18.1 Locator policy

Prefer Playwright locators in this order:

```text
1. getByRole(role, { name })
2. getByLabel(label)
3. getByPlaceholder(placeholder)
4. getByText(text)
5. configured getByTestId(testId)
6. scoped CSS only inside a catalog-backed component adapter
```

Never expose raw CSS selectors in human-written specs.

### 18.2 Leaf routine examples

```ts
export async function openSurface(ctx: RuntimeContext, args: { target: string }) {
  const { page, catalog } = ctx;
  const target = catalog.resolveSurface(args.target);
  await page.getByRole(target.role ?? 'link', { name: target.name }).click();
}

export async function fillField(ctx: RuntimeContext, args: { field: string; value: string }) {
  const locator = await ctx.locators.field(args.field);
  await locator.fill(args.value);
}

export async function checkOption(ctx: RuntimeContext, args: { label: string }) {
  await ctx.page.getByLabel(args.label).check();
}

export async function tableContainsAlias(ctx: RuntimeContext, args: { table: string; alias: string }) {
  const value = ctx.state.aliases[args.alias];
  const table = await ctx.locators.table(args.table);
  await expect(table.getByRole('row', { name: new RegExp(escapeRegExp(value)) })).toBeVisible();
}
```

### 18.3 Runtime state

Each scenario should get isolated state:

```ts
export interface RuntimeState {
  caseId: string;
  aliases: Record<string, string>;
  createdEntities: CreatedEntity[];
  context: ResolvedContext;
}
```

Use Playwright storage state for logged-in personas and browser context isolation.

## 19. Diagnostics

Diagnostics are a first-class product feature. Each diagnostic should include:

```text
- code
- severity
- message
- source file
- line and column
- offending text
- suggested correction
- related context files, if relevant
```

### 19.1 Initial diagnostic codes

| Code | Severity | Meaning |
| --- | --- | --- |
| `HS000` | error | Unknown source statement. |
| `HS010` | error | Ambiguous source statement. |
| `HS020` | error | Context override required but not explicit. |
| `HS030` | error | Unsupported verb/entity combination. |
| `HS040` | error | Unsafe production mutation. |
| `HS050` | error | Missing locator catalog entry. |
| `HS060` | error | Missing fixture or persona. |
| `HS070` | error | Macro expansion cycle detected. |
| `HS080` | error | Generated Gherkin step has no support definition. |
| `HS090` | warning | Deprecated source phrase; use canonical phrase. |
| `HS100` | warning | Source statement is valid but too implementation-specific. |

### 19.2 Example diagnostic

```json
{
  "code": "HS020",
  "severity": "error",
  "message": "Changing auth state from logged-in user to public visitor requires an explicit override phrase.",
  "sourceFile": "specs/public/dps/validator/anonymous.case.md",
  "line": 4,
  "column": 1,
  "text": "Use a public visitor.",
  "suggestion": "For this case only, use a public visitor instead of a logged-in user."
}
```

## 20. Generated artifacts

The plugin should emit this structure:

```text
.generated/human-specs/
  manifest.json
  diagnostics.json
  features/
    dps/price-schemes/components/delivery-fee/create-flat-delivery-fee.feature
  plans/
    dps/price-schemes/components/delivery-fee/create-flat-delivery-fee.plan.json
  support/
    generated-parameter-types.ts
    generated-step-definitions.ts
    generated-world.ts
  source-map/
    case-source-map.json
```

### 20.1 Manifest shape

```json
{
  "generatedAt": "2026-05-27T00:00:00.000Z",
  "cases": [
    {
      "id": "dps.price-schemes.components.delivery-fee.create-flat-delivery-fee",
      "title": "Create a flat Delivery Fee component",
      "sourceFile": "specs/logged/dps/price-schemes/components/delivery-fee/create-flat-delivery-fee.case.md",
      "featureFile": ".generated/human-specs/features/dps/price-schemes/components/delivery-fee/create-flat-delivery-fee.feature",
      "planFile": ".generated/human-specs/plans/dps/price-schemes/components/delivery-fee/create-flat-delivery-fee.plan.json",
      "tags": ["@area.dps.price-schemes.components.delivery-fee", "@persona.dps-write", "@env.staging", "@tier.p1"]
    }
  ]
}
```

## 21. Build phases

### Phase 0: Repository scaffold

Deliverables:

```text
- TypeScript monorepo or single-package project.
- Vite plugin package.
- Example DPS demo project.
- Vitest configured.
- Playwright configured.
- Cucumber-JS configured.
```

Acceptance criteria:

```text
- `pnpm install` succeeds.
- `pnpm test` runs empty tests.
- `pnpm build` compiles TypeScript.
- Example project loads plugin in `vite.config.ts`.
```

### Phase 1: File discovery and source graph

Deliverables:

```text
- Discover `_context.spec.md` and `*.case.md` files.
- Watch files in dev mode.
- Produce source graph with directories and parent-child relationships.
```

Acceptance criteria:

```text
- Nested files are found at arbitrary depth.
- Source graph test covers at least 5 directory levels.
- Source file line numbers are retained.
```

### Phase 2: Markdown parser

Deliverables:

```text
- Extract title and statements from Markdown.
- Preserve quoted strings.
- Ignore fenced code blocks.
- Preserve source locations.
```

Acceptance criteria:

```text
- Parses context file example.
- Parses case file example.
- Unit tests cover bullets, paragraphs, headings, and ignored code blocks.
```

### Phase 3: Context parser and inheritance

Deliverables:

```text
- Parse context statements into typed context operations.
- Apply inheritance chain to cases.
- Implement explicit override rules.
- Emit diagnostics for unsafe implicit override.
```

Acceptance criteria:

```text
- `logged` context inherited by nested case.
- `public` context explicit override works.
- Silent override fails.
- Accumulated fixtures/tags work.
```

### Phase 4: Controlled vocabulary resolver

Deliverables:

```text
- Implement initial deterministic grammar patterns.
- Add optional `compromise` candidate extractor.
- Resolve statements into typed intents.
- Emit unknown/ambiguous diagnostics.
```

Acceptance criteria:

```text
- Recognizes open, choose, create, fill, check, press, save, should appear, table should contain.
- Unknown raw CSS selector statement is rejected.
- Common synonym like click/press/hit resolves to press.
```

### Phase 5: Capability matrix and macros

Deliverables:

```text
- Load compiler catalog JSON.
- Resolve domain entities and aliases.
- Implement macro registry.
- Implement first 3-4 DPS macros.
```

Acceptance criteria:

```text
- `Create a flat Delivery Fee component` expands to leaf nodes.
- Unsupported entity/verb pair fails.
- Macro cycles are detected.
```

### Phase 6: Artifact generation

Deliverables:

```text
- Generate `.feature` files.
- Generate plan JSON files.
- Generate manifest and diagnostics JSON.
- Expose virtual modules.
```

Acceptance criteria:

```text
- Generated Gherkin is stable and snapshot-tested.
- Manifest maps every source case to generated artifacts.
- Diagnostics file is valid JSON.
```

### Phase 7: Cucumber-JS and Playwright runtime

Deliverables:

```text
- Cucumber World with Playwright page/context.
- Generic step definitions.
- Leaf routine registry.
- Basic locator catalog.
- Storage state hook or fake auth for demo app.
```

Acceptance criteria:

```text
- Cucumber can execute generated feature files.
- Playwright can run at least one generated case against demo app.
- Trace is captured on failure.
```

### Phase 8: Demo app and representative cases

Deliverables:

```text
- Minimal fake DPS dashboard UI with enough controls to exercise specs.
- 5-8 human-written case specs.
- 3-5 context fragments.
```

Acceptance criteria:

```text
- Create flat Delivery Fee component works.
- Required field validation works.
- Saved row appears in table.
- Comment prompt works.
- DPS Validator output sections appear.
```

### Phase 9: Developer ergonomics

Deliverables:

```text
- CLI-like npm scripts.
- Human-readable diagnostics output.
- README for authors.
- README for engineers.
```

Acceptance criteria:

```text
- `pnpm specs:compile` produces generated artifacts.
- `pnpm specs:diagnose` prints errors/warnings.
- `pnpm test:e2e` executes generated features.
```

## 22. Proposed npm scripts

```json
{
  "scripts": {
    "build": "tsc -b",
    "test": "vitest run",
    "specs:compile": "vite build --config examples/dps-demo/vite.config.ts",
    "specs:diagnose": "tsx examples/dps-demo/scripts/print-diagnostics.ts",
    "test:e2e": "cucumber-js examples/dps-demo/generated/features --require examples/dps-demo/generated/support/**/*.ts",
    "test:pw": "playwright test",
    "dev": "vite --config examples/dps-demo/vite.config.ts"
  }
}
```

## 23. Sample demo app requirements

The POC does not need the real DPS app. Build a fake page with stable accessible labels:

```text
- Top navigation: Price Schemes, Validate.
- Price Schemes page: Components tab.
- Component type tabs: Delivery Fee, Minimum Order Value.
- Delivery Fee table.
- Create New Component button.
- Modal/form: Base Component Name, Flat Delivery Fee checkbox, Delivery Fee input, Save, Cancel.
- Save comment prompt: comment textarea, Save button.
- Validation message for required name.
- Validate page: Vendors tab, DPS Validator tab.
- DPS Validator form: Vendor ID, Customer Address, Calculate button.
- Output sections: Assignment, Components, Fees, Warnings.
```

This lets the POC prove the compiler/runtime flow without depending on a real staging environment.

## 24. Testing strategy

### 24.1 Unit tests

Test these with Vitest:

```text
- Markdown parsing.
- Context statement parsing.
- Context inheritance.
- Override diagnostics.
- Language pattern matching.
- Entity alias resolution.
- Capability matrix lookup.
- Macro expansion.
- Gherkin generation snapshots.
- Plan generation snapshots.
```

### 24.2 Integration tests

```text
- Compile example source tree.
- Assert generated artifacts exist.
- Assert diagnostics are empty for valid examples.
- Assert diagnostics are present for invalid examples.
```

### 24.3 E2E smoke tests

```text
- Run generated Cucumber feature against demo app.
- Verify Playwright performs UI interactions.
- Verify table row assertion.
- Verify validation assertion.
- Verify trace collection on failure.
```

## 25. Quality gates

Before declaring the POC done:

```text
- TypeScript strict mode enabled.
- All unit tests pass.
- Generated features are deterministic.
- Diagnostics are understandable.
- No raw CSS selector appears in human source examples.
- All generated plans include source file and line numbers.
- All macro expansions are visible in plan JSON.
- Demo cases run from a clean checkout.
```

## 26. Security and safety

The MVP must include guardrails:

```text
- Production mutation is forbidden by default.
- Write persona must be explicit for mutating cases.
- Public visitor context cannot execute write macros.
- Dangerous operations require explicit authoring phrases and catalog allowlisting.
- Credentials and storage state are never committed.
- Generated artifacts should not include secrets.
```

## 27. Implementation risk register

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Authors write uncontrolled English | Compiler becomes unreliable | Start with a small approved grammar and diagnostics. |
| Specs become too abstract | UI automation loses concrete value | Support concrete UI micro-stories. |
| Specs become too implementation-specific | Tests become brittle | Ban raw selectors, waits, CSS classes, API internals. |
| Context inheritance becomes invisible magic | Debugging becomes hard | Emit resolved context for every case. |
| Macro behavior is hidden | Stakeholders lose trust | Emit macro expansion plans. |
| Generated Gherkin is unreadable | Cucumber debugging suffers | Generate readable Gherkin first. |
| Real DPS staging is hard to automate | POC stalls | Use a fake accessible demo app first. |
| Locator catalog drifts | Runtime failures | Validate catalog entries during compile where possible. |
| AI agent overbuilds | MVP slips | Follow phase order and acceptance criteria strictly. |

## 28. Suggested implementation order for Claude/Gemini

Use this exact order:

```text
1. Create repository scaffold.
2. Implement source discovery.
3. Implement Markdown parser.
4. Implement context parser for 10 approved statements.
5. Implement context inheritance and explicit override diagnostics.
6. Implement basic language resolver for 12 UI statement patterns.
7. Implement compiler IR and JSON plan output.
8. Implement generated Gherkin output.
9. Implement demo app.
10. Implement generic Cucumber step definitions.
11. Implement Playwright leaf routines.
12. Run one generated case end-to-end.
13. Add four more representative cases.
14. Add macro registry and one macro.
15. Add diagnostics snapshots and docs.
```

Do not start with a large NLP subsystem. Do not start with a production DPS connection. Do not start by hand-writing hundreds of step definitions.

## 29. Minimal first milestone

The first milestone should compile this input:

```text
examples/dps-demo/specs/logged/_context.spec.md
examples/dps-demo/specs/logged/dps/_context.spec.md
examples/dps-demo/specs/logged/dps/price-schemes/components/delivery-fee/create-flat.case.md
```

Into:

```text
examples/dps-demo/generated/features/dps/price-schemes/components/delivery-fee/create-flat.feature
examples/dps-demo/generated/plans/dps/price-schemes/components/delivery-fee/create-flat.plan.json
examples/dps-demo/generated/manifest.json
examples/dps-demo/generated/diagnostics.json
```

And then execute it successfully against the demo app.

## 30. Final MVP deliverables

At the end of MVP, produce:

```text
- Git repository with implementation.
- Demo video or terminal log showing compile + run.
- Generated feature examples.
- Generated execution plan examples.
- Diagnostics examples.
- Authoring guide.
- Engineering guide.
- Known limitations.
- Backlog for real DPS integration.
```

## 31. Real DPS integration after MVP

Only after the demo app MVP passes, integrate with real DPS staging.

Steps:

```text
1. Identify stable accessible labels in DPS.
2. Build locator catalog for real DPS surfaces.
3. Implement storage-state auth for staging personas.
4. Implement fixture for active Global Entity.
5. Run read-only cases first.
6. Run write cases in isolated test namespace/data.
7. Add cleanup routines and TTL naming.
8. Add health-check scheduler.
```

## 32. What not to compromise

These are architectural guardrails:

```text
- Human source remains human-language, not YAML/TS metadata.
- Gherkin remains generated compatibility output, not the main authoring burden.
- Folder context is explicit human-language, not inferred solely from folder names.
- Overrides for high-risk metadata must be explicit.
- `compromise` is helper, catalog is authority.
- Macros expand at build time into visible plans.
- Playwright selectors are implementation details hidden behind leaf routines/catalogs.
- Diagnostics must happen before runtime whenever possible.
```

