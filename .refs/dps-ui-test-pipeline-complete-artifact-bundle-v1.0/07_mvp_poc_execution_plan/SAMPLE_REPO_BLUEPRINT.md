# Sample Repository Blueprint

This file gives Claude/Gemini concrete starter files for the POC repository.

## `package.json`

```json
{
  "name": "dps-human-spec-poc",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "tsc -b",
    "test": "vitest run",
    "test:watch": "vitest",
    "specs:compile": "vite build --config examples/dps-demo/vite.config.ts",
    "test:e2e": "cucumber-js examples/dps-demo/generated/features --require-module tsx --require examples/dps-demo/generated/support/**/*.ts",
    "playwright:install": "playwright install chromium"
  },
  "workspaces": [
    "packages/*",
    "examples/*"
  ]
}
```

## `packages/vite-plugin-human-specs/src/options.ts`

```ts
export interface HumanSpecsPluginOptions {
  include?: string[];
  contextFileName?: string;
  caseFilePattern?: string;
  outDir?: string;
  catalogFile?: string;
  failOnWarnings?: boolean;
  generatedGherkinStyle?: 'readable' | 'plan-driven';
}

export const defaultOptions: Required<HumanSpecsPluginOptions> = {
  include: ['specs/**/*.spec.md', 'specs/**/*.case.md'],
  contextFileName: '_context.spec.md',
  caseFilePattern: '**/*.case.md',
  outDir: 'generated/human-specs',
  catalogFile: 'specs/catalog/compiler-catalog.json',
  failOnWarnings: false,
  generatedGherkinStyle: 'readable',
};
```

## `examples/dps-demo/vite.config.ts`

```ts
import { defineConfig } from 'vite';
import { humanSpecs } from '../../packages/vite-plugin-human-specs/src';

export default defineConfig({
  plugins: [
    humanSpecs({
      include: ['specs/**/*.spec.md', 'specs/**/*.case.md'],
      outDir: 'generated/human-specs',
      catalogFile: 'specs/catalog/compiler-catalog.json',
      generatedGherkinStyle: 'readable',
    }),
  ],
});
```

## Example context file

Path:

```text
examples/dps-demo/specs/logged/_context.spec.md
```

Content:

```markdown
# Logged user context

All cases under this folder start as a logged-in user.
Use the staging environment unless a child folder says otherwise.
Do not run these cases against production.
```

## Example DPS context file

Path:

```text
examples/dps-demo/specs/logged/dps/_context.spec.md
```

Content:

```markdown
# DPS write context

Use a DPS write persona.
Select an active Global Entity before editing DPS configuration.
```

## Example component context file

Path:

```text
examples/dps-demo/specs/logged/dps/price-schemes/components/delivery-fee/_context.spec.md
```

Content:

```markdown
# Delivery Fee component context

All cases under this folder work with Delivery Fee components.
Use safe generated component names for created records.
```

## Example case file

Path:

```text
examples/dps-demo/specs/logged/dps/price-schemes/components/delivery-fee/create-flat-delivery-fee.case.md
```

Content:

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

## Example generated plan

```json
{
  "id": "dps.price-schemes.components.delivery-fee.create-flat-delivery-fee",
  "title": "Create a flat Delivery Fee component",
  "sourceFile": "specs/logged/dps/price-schemes/components/delivery-fee/create-flat-delivery-fee.case.md",
  "resolvedContext": {
    "values": {
      "auth.state": "logged-in",
      "environment": "staging",
      "persona": "dps-write",
      "globalEntity": "active"
    },
    "contextChain": [
      "specs/logged/_context.spec.md",
      "specs/logged/dps/_context.spec.md",
      "specs/logged/dps/price-schemes/components/delivery-fee/_context.spec.md"
    ]
  },
  "nodes": [
    { "id": "n1", "type": "navigation", "routine": "nav.open", "args": { "target": "Price Schemes" }, "dependsOn": [] },
    { "id": "n2", "type": "navigation", "routine": "nav.open", "args": { "target": "Components" }, "dependsOn": ["n1"] },
    { "id": "n3", "type": "navigation", "routine": "nav.choose", "args": { "target": "Delivery Fee" }, "dependsOn": ["n2"] },
    { "id": "n4", "type": "leaf", "routine": "ui.press", "args": { "target": "Create New Component" }, "dependsOn": ["n3"] },
    { "id": "n5", "type": "leaf", "routine": "ui.fillUnique", "args": { "field": "Base Component Name", "seed": "Smoke Flat DF", "alias": "componentName" }, "dependsOn": ["n4"] },
    { "id": "n6", "type": "leaf", "routine": "ui.check", "args": { "label": "Flat Delivery Fee" }, "dependsOn": ["n5"] },
    { "id": "n7", "type": "leaf", "routine": "ui.fill", "args": { "field": "Delivery Fee", "value": "2.50" }, "dependsOn": ["n6"] },
    { "id": "n8", "type": "leaf", "routine": "component.save", "args": { "entity": "delivery-fee-component" }, "dependsOn": ["n7"] },
    { "id": "n9", "type": "assertion", "routine": "assert.notification", "args": { "kind": "saved" }, "dependsOn": ["n8"] },
    { "id": "n10", "type": "assertion", "routine": "assert.tableContainsAlias", "args": { "table": "Delivery Fee", "alias": "componentName" }, "dependsOn": ["n9"] }
  ]
}
```

