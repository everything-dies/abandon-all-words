# DPS Natural-Language Scenario Samples

> Historical reference: despite the "latest" filename, this draft predates the current AAW
> architecture. It still describes generated Gherkin/Cucumber/Playwright artifacts and a Vite-plugin
> compiler model. Current direction keeps Human Specs as source, derives deterministic Structural
> Semantic Tree + Term Index + Classification Artifact, and uses in-memory Build-Time Test Projection
> for normal execution.

| Field | Value |
|---|---|
| Version | 0.6 |
| Prepared date | 2026-05-27 |
| Status | Secondary living draft, refreshed to current architecture |
| Primary strategy document tracked | `ui-test-pipeline-living-strategy-v0.9` |
| Source document analyzed | `DPS User Manual (1).pdf` |
| Purpose | Provide realistic DPS sample scenarios for the Vite-plugin compiler model, using human-language context fragments, explicit inheritance overrides, concrete UI micro-stories, generated canonical Gherkin, and Playwright/Cucumber execution plans. |

> This v0.6 edition intentionally supersedes the older v0.1-v0.5 sample style where many examples still looked like hand-authored Gherkin with long tag blocks. In the current model, the author-facing source is a controlled human-language API. Gherkin is generated as a compatibility target for Cucumber-JS.

## Contents

- [0. Current-state correction](#0-current-state-correction)
- [1. Maintenance contract with the primary strategy document](#1-maintenance-contract-with-the-primary-strategy-document)
- [2. Authoring model](#2-authoring-model)
- [3. DPS source tree and inherited context fragments](#3-dps-source-tree-and-inherited-context-fragments)
- [4. Controlled UI micro-story language](#4-controlled-ui-micro-story-language)
- [5. Compiler and macro shape](#5-compiler-and-macro-shape)
- [6. Detailed latest-state scenario samples](#6-detailed-latest-state-scenario-samples)
- [7. Scenario backlog, rewritten in current style](#7-scenario-backlog-rewritten-in-current-style)
- [Appendix A. Deprecated patterns from older drafts](#appendix-a-deprecated-patterns-from-older-drafts)
- [Appendix B. Concern register](#appendix-b-concern-register)
- [Appendix C. Open questions](#appendix-c-open-questions)
- [Appendix D. Change log](#appendix-d-change-log)
- [Appendix E. DPS manual source map](#appendix-e-dps-manual-source-map)

## 0. Current-state correction

The previous DPS sample drafts were useful, but the Markdown became conceptually stale in one important way: several examples still presented **canonical Gherkin and long metadata tags as if they were the normal authoring surface**.

The latest decision is different:

```text
Author-facing source:
  controlled human-language context fragments and case files

Compiler responsibility:
  discover files deeply
  parse source fragments into AST nodes
  resolve inherited context and explicit overrides
  normalize UI micro-stories into typed operations
  expand macros
  emit Gherkin, Cucumber support modules, Playwright plans, manifests, and diagnostics

Runtime responsibility:
  execute generated Cucumber/Playwright artifacts deterministically
```

So this document now treats Gherkin as **generated output**, not the primary source that non-technical authors must maintain.

### 0.1 Updated decision snapshot

| Topic | Current decision |
|---|---|
| Compiler host | Build-time Vite plugin. |
| Author-facing source | Human-language `.spec` / `.case` fragments. File extensions are provisional. |
| Inheritable context | Human-language context fragments placed in folders. Not YAML, JSON, or TypeScript. |
| Folder names | Useful for navigation and ID hints, but critical behavior must be stated in fragments. |
| Override behavior | Sensitive inherited fields require explicit override phrases. |
| Test style | Concrete UI micro-stories are allowed and encouraged when they describe user-visible behavior. |
| Forbidden authoring style | Raw selectors, DOM classes, component-library internals, arbitrary sleeps, network implementation details. |
| Gherkin role | Generated compatibility target for Cucumber-JS, plus optional debug/readable output. |
| Macro role | Build-time expansion from typed intent to execution plan and generated step wiring. |

### 0.2 What this document now optimizes for

The sample scenarios should demonstrate a human-friendly API such as:

```text
Open Price Schemes.
Choose Components.
Choose Delivery Fee.
Create a new component.
Fill "Base Component Name" with "Smoke Flat DF".
Check "Flat Delivery Fee".
Fill "Delivery Fee" with "2.50".
Save the component.
The saved confirmation should appear.
The Delivery Fee table should contain "Smoke Flat DF".
```

The compiler may emit this later:

```gherkin
Scenario: Pricing operator creates a flat Delivery Fee component
  Given the compiled DPS context is prepared for "dps.components.delivery-fee.flat.create"
  When I open Price Schemes
  And I choose Components
  And I choose Delivery Fee
  And I create a new component
  And I fill the "Base Component Name" field with "Smoke Flat DF"
  And I check the "Flat Delivery Fee" option
  And I fill the "Delivery Fee" field with "2.50"
  And I save the component
  Then the saved confirmation is visible
  And the Delivery Fee table contains "Smoke Flat DF"
```

But the source of truth is the controlled human-language case file plus inherited context chain.

## 1. Maintenance contract with the primary strategy document

This companion document tracks `ui-test-pipeline-living-strategy-v0.9`. It should evolve independently, but it must not drift from the primary strategy decisions.

### 1.1 Strategy concepts reflected here

| Primary strategy concept | How this sample document applies it |
|---|---|
| Vite plugin as compiler host | All examples assume build-time traversal, AST parsing, macro expansion, and generated artifacts. |
| Human-language context fragments | Folder-level inherited context is expressed as readable controlled language. |
| Explicit overrides | Sensitive changes use phrases such as `For this folder only, override...` or `For this case only...`. |
| Concrete UI micro-stories | Cases describe visible interactions with labels, fields, buttons, tables, notifications, and validation. |
| Behavioral UI over implementation details | Samples avoid CSS selectors, DOM shape, component-library names, and waits. |
| Gherkin as generated target | Gherkin examples are marked as generated output, not author-authored source. |
| Macro expansion | Each detailed sample includes macro/plan sketches. |
| Fixtures over test dependencies | Samples assume isolated fixtures such as active GEID, unique component names, and disposable records. |

### 1.2 Edit policy for this secondary document

- Keep the Markdown GitHub-flavored and compatible with common previewers.
- Use fenced code blocks with explicit languages such as `text`, `gherkin`, `json`, or `ts`.
- Do not use YAML examples for inherited author-facing context.
- Show generated JSON only as compiler output, not as business-authored source.
- Keep destructive or write flows staged unless a future safety policy explicitly allows otherwise.
- Preserve unresolved design questions in the concern register or open questions.

## 2. Authoring model

### 2.1 Two source file kinds

The current design has two human-language source file kinds.

| Source kind | Purpose | Typical location | Author writes |
|---|---|---|---|
| Context fragment | Declares inherited assumptions for a folder subtree. | `_context.spec` or similar. | Defaults, safety rules, persona, environment, domain, starting surface, fixtures. |
| Case file | Describes one scenario or a small scenario group. | `create.case`, `missing-name.case`, etc. | UI micro-story, goal, local overrides, assertions. |

The exact file names are still provisional. The important property is that both are **controlled human language**, not machine config.

### 2.2 Generated artifact contract

The Vite plugin can generate several artifact types from the source tree:

| Generated artifact | Consumer | Purpose |
|---|---|---|
| `.generated/features/**/*.feature` | Cucumber-JS | Canonical executable Gherkin. |
| `.generated/support/**/*.ts` | Cucumber-JS / Playwright | Step dispatchers, World wiring, hooks, and plan binding. |
| `.generated/plans/**/*.json` | Playwright executor / dashboard | Macro-expanded execution graph. |
| `.generated/manifest.json` | Scheduler / health dashboard | Scenario inventory, metadata, owners, tiers, and source paths. |
| `.generated/types/**/*.d.ts` | Editors / TypeScript tooling | Autocomplete and diagnostics for allowed phrases. |
| `virtual:dps-specs/*` | Vite dev server | Live previews, diagnostics, and generated artifacts during authoring. |

### 2.3 Source-to-runtime flow

```text
source tree
  -> discover context fragments and case files
  -> parse fragments into AST nodes
  -> build inherited context graph
  -> parse case files into UI micro-story AST
  -> normalize phrases using vocabulary and optional lightweight NLP
  -> resolve intent tuples
  -> expand macros into execution plans
  -> emit generated Gherkin and support code
  -> run with Cucumber-JS and Playwright
```

## 3. DPS source tree and inherited context fragments

### 3.1 Example source tree

```text
src/
  logged/
    _context.spec
    dps/
      _context.spec
      components/
        _context.spec
        delivery-fee/
          _context.spec
          flat/
            _context.spec
            create.case
            missing-name.case
          distance-based/
            create-with-intervals.case
      assignments/
        _context.spec
        campaigns/
          _context.spec
          time-recurring/
            _context.spec
            create-lunch-campaign.case
      validate/
        _context.spec
        vendors/
          filter-vendor-list.case
        dps-validator/
          calculate-customer-price.case
  public/
    _context.spec
    dps-access-help/
      _context.spec
      open-help.case
```

The folder structure is meaningful, but it is not enough by itself. Each important inherited assumption is stated in a fragment.

### 3.2 Root logged context

```text
# src/logged/_context.spec

All cases under this folder start with a logged-in user.
Use the staging environment unless a narrower context explicitly overrides it.
Use stored authentication state instead of logging in through the UI for every case.
Do not run write cases against production.
```

Compiler statements:

```json
[
  { "kind": "auth.mode", "value": "logged-in", "source": "src/logged/_context.spec" },
  { "kind": "environment", "value": "staging", "source": "src/logged/_context.spec" },
  { "kind": "auth.strategy", "value": "storage-state", "source": "src/logged/_context.spec" },
  { "kind": "safety.rule", "value": "no-production-writes", "source": "src/logged/_context.spec" }
]
```

### 3.3 DPS context

```text
# src/logged/dps/_context.spec

All cases in this folder are about DPS.
Use the DPS web dashboard surface.
Use a DPS write persona for setup and configuration cases.
Every case must select an active Global Entity before changing DPS configuration.
Build generated case IDs with the "dps" prefix.
```

### 3.4 Delivery Fee context

```text
# src/logged/dps/components/delivery-fee/_context.spec

All cases in this folder are about Delivery Fee components.
Start from Price Schemes.
Choose the Components tab.
Choose Delivery Fee as the component type.
Use unique smoke-test component names.
Created components must be disposable or cleaned up by the test system.
```

### 3.5 Flat Delivery Fee context

```text
# src/logged/dps/components/delivery-fee/flat/_context.spec

All cases in this folder are about flat Delivery Fee components.
When creating a component here, check the "Flat Delivery Fee" option.
Use the "Delivery Fee" field for the flat amount.
```

### 3.6 Explicit override example

```text
# src/logged/dps/validate/dps-validator/_context.spec

All cases in this folder are about the DPS Validator.
For this folder only, override the inherited DPS write persona with a DPS read persona.
For this folder only, override write mode with read-only mode.
Validator cases should not mutate DPS configuration.
```

This should compile into an auditable override record:

```json
{
  "overrides": [
    {
      "field": "persona",
      "from": "dps-write",
      "to": "dps-read",
      "source": "src/logged/dps/validate/dps-validator/_context.spec",
      "reason": "explicit folder override"
    },
    {
      "field": "mode",
      "from": "write",
      "to": "read-only",
      "source": "src/logged/dps/validate/dps-validator/_context.spec",
      "reason": "explicit folder override"
    }
  ]
}
```

### 3.7 Merge behavior

| Context field | Merge behavior | Override requirement |
|---|---|---|
| `auth.mode` | Singleton | Explicit override required. |
| `environment` | Singleton | Explicit override required. |
| `persona` | Singleton | Explicit override required. |
| `mode` / `mutability` | Singleton | Explicit override required. |
| `domain` | Singleton | Explicit override required if changed. |
| `area` | Singleton, narrower child may replace broader parent | Explicit override recommended. |
| `surface` | Singleton | Explicit override required if changed. |
| `fixtures` | Additive set | Removal requires explicit override. |
| `capabilities` | Additive set | Removal requires explicit override. |
| `safety.rules` | Additive set | Removal should be forbidden or highly restricted. |
| `id.prefix` | Derived from fragments and path | Compiler-owned. |
| `tags` | Generated from resolved context | Compiler-owned. |

## 4. Controlled UI micro-story language

### 4.1 Preferred style

The DPS source should describe user-visible UI behavior:

```text
Open Price Schemes.
Choose Components.
Choose Delivery Fee.
Create a new component.
Fill "Base Component Name" with "Smoke Flat DF".
Check "Flat Delivery Fee".
Fill "Delivery Fee" with "2.50".
Save the component.
The saved confirmation should appear.
The Delivery Fee table should contain "Smoke Flat DF".
```

This is concrete, but it is still behavioral. It describes what the user sees and does, not how the React component tree is implemented.

### 4.2 Rejected style

```text
Click `.MuiButtonBase-root:nth-child(4)`.
Set `[name="componentName"]` to "Smoke Flat DF".
Wait 500 milliseconds.
Expect `.Toastify__toast--success` to have class `visible`.
Assert the Redux store contains the component.
```

These statements encode implementation details and should fail at compile/lint time.

### 4.3 Intent spine plus UI leaves

Concrete UI micro-stories need an intent spine so that long click/fill sequences do not lose business meaning.

```text
Intent spine:
  Create a flat Delivery Fee component.

Concrete UI leaves:
  Open Price Schemes.
  Choose Components.
  Choose Delivery Fee.
  Create a new component.
  Fill "Base Component Name".
  Check "Flat Delivery Fee".
  Fill "Delivery Fee".
  Save.
  Assert confirmation.
  Assert table row.
```

The compiler should keep both layers:

```json
{
  "goal": "component.deliveryFee.flat.create",
  "uiLeaves": [
    "navigation.open.priceSchemes",
    "navigation.choose.components",
    "navigation.choose.deliveryFee",
    "record.create.component",
    "field.fill.baseComponentName",
    "option.check.flatDeliveryFee",
    "field.fill.deliveryFee",
    "record.save",
    "assertion.notification.saved",
    "assertion.table.containsRow"
  ]
}
```

### 4.4 Drawbacks of concrete UI specs

| Drawback | Why it matters | Mitigation |
|---|---|---|
| They can freeze the current UX. | Every label and screen order becomes a contract. | Keep goal-level intent above the UI leaves and review scenarios when UX changes intentionally. |
| They can become verbose. | Long click/fill scripts are hard to read and maintain. | Use macros for repeated clusters such as `create a flat Delivery Fee component`. |
| They can over-assert. | Checking every intermediate state creates brittle tests. | Assert meaningful user feedback, saved state, table presence, or validation. |
| They can drift toward implementation testing. | Authors may mention CSS, DOM, stores, APIs, or timing. | Lint those terms and reject them from business-authored specs. |
| They can duplicate manual documentation. | A test suite can become a second user manual. | Keep only behavior that provides health, regression, or risk value. |

### 4.5 Allowed UI vocabulary seed

| Author phrase family | Canonical operation |
|---|---|
| Open `X` | `navigation.open(X)` |
| Choose `X` | `navigation.choose(X)` or `option.choose(X)` depending on context. |
| Create a new `X` | `record.create(X)` |
| Fill `Field` with `Value` | `field.fill(label, value)` |
| Leave `Field` empty | `field.leaveEmpty(label)` |
| Check `Option` | `option.check(label)` |
| Uncheck `Option` | `option.uncheck(label)` |
| Select `Value` from `Field` | `field.select(label, value)` |
| Add another interval | `collection.add(interval)` |
| Remove this row | `collection.remove(row)` |
| Save | `record.save()` |
| Cancel | `record.cancel()` |
| The confirmation should appear | `assert.notification.visible(kind)` |
| The field should show validation | `assert.validation.visible(field)` |
| The table should contain `X` | `assert.table.containsRow(table, rowText)` |
| The table should not contain `X` | `assert.table.notContainsRow(table, rowText)` |

## 5. Compiler and macro shape

### 5.1 AST sketch

The Vite plugin should parse context fragments and cases into typed AST nodes before generating anything for Cucumber.

```ts
type ContextStatementNode =
  | { kind: 'auth.mode'; value: 'logged-in' | 'public'; source: SourceRef }
  | { kind: 'environment'; value: 'staging' | 'production'; source: SourceRef }
  | { kind: 'persona'; value: string; source: SourceRef }
  | { kind: 'safety.rule'; value: string; source: SourceRef }
  | { kind: 'fixture.add'; value: string; source: SourceRef }
  | { kind: 'override'; field: string; value: string; source: SourceRef };

type UiMicroStoryNode =
  | { kind: 'goal'; value: string; source: SourceRef }
  | { kind: 'ui.open'; target: string; source: SourceRef }
  | { kind: 'ui.choose'; target: string; source: SourceRef }
  | { kind: 'ui.fill'; label: string; value: string; source: SourceRef }
  | { kind: 'ui.check'; label: string; source: SourceRef }
  | { kind: 'ui.save'; source: SourceRef }
  | { kind: 'assert.notification'; name: string; source: SourceRef }
  | { kind: 'assert.tableContains'; table: string; text: string; source: SourceRef }
  | { kind: 'assert.validation'; label: string; source: SourceRef };
```

### 5.2 Macro expansion shape

A goal-level phrase can expand into a plan while still preserving the UI leaves for traceability.

```text
component.deliveryFee.flat.create
  -> guards.requireLoggedIn
  -> guards.requireDpsWritePersona
  -> context.selectActiveGlobalEntity
  -> navigation.openPriceSchemes
  -> navigation.chooseComponents
  -> navigation.chooseDeliveryFee
  -> component.openCreateModal
  -> form.fillBaseComponentName
  -> form.checkFlatDeliveryFee
  -> form.fillDeliveryFee
  -> record.save
  -> assertions.notification.saved
  -> assertions.table.deliveryFee.containsRow
```

### 5.3 Generated Gherkin strategy

There are two viable generated Gherkin styles.

| Style | Example | Tradeoff |
|---|---|---|
| Readable generated steps | `When I fill the "Delivery Fee" field with "2.50"` | Easier for humans to debug; more Cucumber step definitions. |
| Plan-dispatch generated steps | `When I execute compiled plan "dps.component.delivery-fee.flat.create"` | Simpler step definitions; less readable in Cucumber reports. |

Recommended default: generate readable Gherkin for reports, but bind each step to a compiled plan node ID so the runtime does not re-infer intent from English.

```gherkin
Scenario: Pricing operator creates a flat Delivery Fee component
  Given compiled context "dps.component.delivery-fee.flat.create" is prepared
  When step "open-price-schemes" is executed as: I open Price Schemes
  And step "fill-delivery-fee" is executed as: I fill the "Delivery Fee" field with "2.50"
  Then step "assert-row" is executed as: the Delivery Fee table contains "Smoke Flat DF"
```

This exact syntax is only illustrative. The principle is that Cucumber remains readable, while the execution is driven by generated plan IDs.

## 6. Detailed latest-state scenario samples

### S-001 - Select the active DPS context

**Source basis:** DPS access flows and selected Global Entity context.

**Source path:**

```text
src/logged/dps/context/select-geid.case
```

**Author-facing case file:**

```text
Select the active DPS context.

Open the DPS dashboard.
Select the Global Entity "GV_PT".
The active Global Entity should be "GV_PT".
```

**Resolved context summary:**

```json
{
  "id": "dps.context.select-geid",
  "authMode": "logged-in",
  "environment": "staging",
  "persona": "dps-write",
  "surface": "dps-web-dashboard",
  "fixtures": [],
  "sourcePath": "src/logged/dps/context/select-geid.case"
}
```

**Generated canonical Gherkin:**

```gherkin
@id.dps.context.select-geid
@dps
@staging
@persona.dps-write
@p0
Feature: DPS context

  Scenario: Pricing operator selects the active Global Entity
    Given the compiled DPS context is prepared for "dps.context.select-geid"
    When I open the DPS dashboard
    And I select the Global Entity "GV_PT"
    Then the active Global Entity is "GV_PT"
```

**Macro sketch:**

```text
context.selectGlobalEntity
  -> guards.requireLoggedIn
  -> navigation.openDpsDashboard
  -> ui.openGlobalEntityDropdown
  -> ui.chooseGlobalEntity("GV_PT")
  -> assertions.context.activeGlobalEntity("GV_PT")
```

**Catalog notes:**

- `GEID`, `Global Entity`, and `active DPS context` should be aliases.
- Most write cases should inherit or call this as a context fixture instead of repeating the UI journey.

### S-002 - Required validation appears when Base Component Name is missing

**Source basis:** Delivery Fee component creation requires a meaningful Base Component Name, and the Flat Delivery Fee workflow includes the Base Component Name, Flat Delivery Fee option, Delivery Fee field, and Save.

**Source path:**

```text
src/logged/dps/components/delivery-fee/flat/missing-name.case
```

**Author-facing case file:**

```text
Create a flat Delivery Fee component without a component name.

For this case only, keep the form intentionally invalid.
Do not save a real component.

Open Price Schemes.
Choose Components.
Choose Delivery Fee.
Create a new component.
Leave "Base Component Name" empty.
Check "Flat Delivery Fee".
Fill "Delivery Fee" with "2.50".
Save the component.
The "Base Component Name" field should show required validation.
The component should not be saved.
```

**Generated canonical Gherkin:**

```gherkin
@id.dps.component.delivery-fee.flat.missing-name
@dps
@price-schemes
@delivery-fee
@staging
@persona.dps-write
@negative
Feature: Flat Delivery Fee component validation

  Scenario: Required validation appears when Base Component Name is missing
    Given the compiled DPS context is prepared for "dps.component.delivery-fee.flat.missing-name"
    And this case intentionally keeps the form invalid
    When I open Price Schemes
    And I choose Components
    And I choose Delivery Fee
    And I create a new component
    And I leave the "Base Component Name" field empty
    And I check the "Flat Delivery Fee" option
    And I fill the "Delivery Fee" field with "2.50"
    And I save the component
    Then the "Base Component Name" field shows required validation
    And the component is not saved
```

**Intent and UI leaves:**

```json
{
  "goal": "component.deliveryFee.flat.validateRequiredName",
  "localOverrides": [
    "invalid-form",
    "no-real-save"
  ],
  "uiLeaves": [
    "open Price Schemes",
    "choose Components",
    "choose Delivery Fee",
    "create a new component",
    "leave Base Component Name empty",
    "check Flat Delivery Fee",
    "fill Delivery Fee",
    "save component",
    "assert field validation",
    "assert not saved"
  ]
}
```

**Macro sketch:**

```text
component.deliveryFee.flat.validateRequiredName
  -> guards.requireWriteAccess
  -> context.ensureActiveGlobalEntity
  -> navigation.priceSchemes.components.deliveryFee
  -> component.openCreateModal
  -> form.leaveEmpty("Base Component Name")
  -> form.check("Flat Delivery Fee")
  -> form.fill("Delivery Fee", "2.50")
  -> record.trySave
  -> assertions.validation.required("Base Component Name")
  -> assertions.record.notCreated
```

**Catalog notes:**

- This is a good example of a UI micro-story that does not test implementation details.
- The assertion is user-visible validation, not CSS class state.

### S-003 - Create a flat Delivery Fee component and assert table row

**Source basis:** General component creation path plus Flat Delivery Fee fields.

**Source path:**

```text
src/logged/dps/components/delivery-fee/flat/create.case
```

**Author-facing case file:**

```text
Create a flat Delivery Fee component.

Use a unique component name like "Smoke Flat DF".
Open Price Schemes.
Choose Components.
Choose Delivery Fee.
Create a new component.
Fill "Base Component Name" with the unique component name.
Check "Flat Delivery Fee".
Fill "Delivery Fee" with "2.50".
Save the component.
The saved confirmation should appear.
The Delivery Fee table should contain the unique component name.
```

**Generated canonical Gherkin:**

```gherkin
@id.dps.component.delivery-fee.flat.create
@dps
@price-schemes
@delivery-fee
@staging
@persona.dps-write
@fixture.unique-component-name
Feature: Flat Delivery Fee components

  Scenario: Pricing operator creates a flat Delivery Fee component
    Given the compiled DPS context is prepared for "dps.component.delivery-fee.flat.create"
    And a unique component name is available as "Smoke Flat DF"
    When I open Price Schemes
    And I choose Components
    And I choose Delivery Fee
    And I create a new component
    And I fill the "Base Component Name" field with "Smoke Flat DF"
    And I check the "Flat Delivery Fee" option
    And I fill the "Delivery Fee" field with "2.50"
    And I save the component
    Then the saved confirmation is visible
    And the Delivery Fee table contains "Smoke Flat DF"
```

**Generated execution plan sketch:**

```json
{
  "id": "dps.component.delivery-fee.flat.create",
  "source": "src/logged/dps/components/delivery-fee/flat/create.case",
  "contextChain": [
    "src/logged/_context.spec",
    "src/logged/dps/_context.spec",
    "src/logged/dps/components/_context.spec",
    "src/logged/dps/components/delivery-fee/_context.spec",
    "src/logged/dps/components/delivery-fee/flat/_context.spec"
  ],
  "macros": [
    "context.useDpsWriteUser",
    "context.selectActiveGlobalEntity",
    "component.deliveryFee.flat.create",
    "assertions.notification.saved",
    "assertions.table.deliveryFee.containsRow"
  ],
  "cleanup": [
    "component.deliveryFee.deleteIfCreated"
  ]
}
```

**Macro sketch:**

```text
component.deliveryFee.flat.create
  -> guards.requireNoProductionWrite
  -> guards.requireDpsWritePersona
  -> context.ensureActiveGlobalEntity
  -> navigation.open("Price Schemes")
  -> navigation.choose("Components")
  -> navigation.choose("Delivery Fee")
  -> record.createNew("Component")
  -> form.fillByLabel("Base Component Name", uniqueName)
  -> form.checkByLabel("Flat Delivery Fee")
  -> form.fillByLabel("Delivery Fee", "2.50")
  -> record.save
  -> assertions.notification.visible("saved")
  -> assertions.table.containsRow("Delivery Fee", uniqueName)
```

### S-004 - Create a distance-based Delivery Fee component with intervals

**Source basis:** Distance Based Delivery Fee supports distance/time metric selection, threshold rows, Add More Intervals, Remove, Save, and Cancel.

**Source path:**

```text
src/logged/dps/components/delivery-fee/distance-based/create-with-intervals.case
```

**Author-facing case file:**

```text
Create a distance-based Delivery Fee component with intervals.

Use a unique component name like "Smoke DBDF".
Open Price Schemes.
Choose Components.
Choose Delivery Fee.
Create a new component.
Fill "Base Component Name" with the unique component name.
Choose "Drive Distance".
Fill the first distance interval from "0" to "2" with fee "0.99".
Add another interval.
Fill the second distance interval from "2" to "5" with fee "1.99".
Save the component.
The saved confirmation should appear.
The Delivery Fee table should contain the unique component name.
```

**Generated canonical Gherkin:**

```gherkin
@id.dps.component.delivery-fee.distance-based.create-with-intervals
@dps
@price-schemes
@delivery-fee
@staging
@persona.dps-write
@fixture.unique-component-name
Feature: Distance Based Delivery Fee components

  Scenario: Pricing operator creates a Distance Based Delivery Fee component with intervals
    Given the compiled DPS context is prepared for "dps.component.delivery-fee.distance-based.create-with-intervals"
    And a unique component name is available as "Smoke DBDF"
    When I open Price Schemes
    And I choose Components
    And I choose Delivery Fee
    And I create a new component
    And I fill the "Base Component Name" field with "Smoke DBDF"
    And I choose "Drive Distance"
    And I set delivery fee intervals:
      | from | to | fee  |
      | 0    | 2  | 0.99 |
      | 2    | 5  | 1.99 |
    And I save the component
    Then the saved confirmation is visible
    And the Delivery Fee table contains "Smoke DBDF"
```

**Macro sketch:**

```text
component.deliveryFee.distanceBased.create
  -> guards.requireNoProductionWrite
  -> context.ensureActiveGlobalEntity
  -> navigation.priceSchemes.components.deliveryFee
  -> component.openCreateModal
  -> form.fillByLabel("Base Component Name", uniqueName)
  -> form.chooseMetric("Drive Distance")
  -> intervals.ensureRowCount(2)
  -> intervals.fillDeliveryFeeRows
  -> validations.ensureIncreasingRanges
  -> record.save
  -> assertions.notification.saved
  -> assertions.table.deliveryFee.containsRow
```

**Catalog notes:**

- The source phrase can stay natural, but the compiler should validate monotonic interval boundaries before running the browser.
- `Drive Distance`, `Drive Time`, `kilometers`, and `minutes` need canonical aliases.

### S-005 - Save comment prompt appears after saving a component

**Source basis:** DPS allows free-text comments when creating or updating components/assignments. The manual shows a prompt after saving components/assignments.

**Source path:**

```text
src/logged/dps/components/delivery-fee/flat/save-comment-prompt.case
```

**Author-facing case file:**

```text
Save a flat Delivery Fee component with a comment.

Use a unique component name like "Smoke Comment DF".
Open Price Schemes.
Choose Components.
Choose Delivery Fee.
Create a new component.
Fill "Base Component Name" with the unique component name.
Check "Flat Delivery Fee".
Fill "Delivery Fee" with "2.50".
Save the component.
The save comment prompt should appear.
Fill the comment with "Created by automated smoke scenario".
Confirm the save comment prompt.
The component should be saved.
The component row should show a comment tooltip.
```

**Generated canonical Gherkin:**

```gherkin
@id.dps.component.delivery-fee.flat.save-comment-prompt
@dps
@price-schemes
@delivery-fee
@staging
@persona.dps-write
@fixture.unique-component-name
Feature: DPS component comments

  Scenario: Pricing operator adds a save comment while creating a flat Delivery Fee component
    Given the compiled DPS context is prepared for "dps.component.delivery-fee.flat.save-comment-prompt"
    And a unique component name is available as "Smoke Comment DF"
    When I create a flat Delivery Fee component named "Smoke Comment DF" with fee "2.50"
    Then the save comment prompt is visible
    When I fill the comment with "Created by automated smoke scenario"
    And I confirm the save comment prompt
    Then the component "Smoke Comment DF" is saved
    And the component row shows a comment tooltip
```

**Macro sketch:**

```text
component.deliveryFee.flat.createWithComment
  -> component.deliveryFee.flat.fillForm
  -> record.save
  -> assertions.modal.visible("Save Delivery Fee Configuration")
  -> form.fillComment
  -> record.confirmCommentSave
  -> assertions.component.saved
  -> assertions.table.rowHasCommentTooltip
```

**Catalog notes:**

- This is a good example of nested macro composition: `createWithComment` can reuse `fillForm` and `saveComment` routines.
- Avoid asserting the internal tooltip implementation; assert that the user-visible comment affordance is present.

### S-006 - Create a daily lunch campaign with override components

**Source basis:** Campaigns are part of the DPS assignment model. Campaign setup can involve override components, conditions, dates, and time recurrence.

**Context fragment:**

```text
# src/logged/dps/assignments/campaigns/time-recurring/_context.spec

All cases in this folder are about time-recurring DPS campaigns.
Start from the Campaigns page.
Use campaign override components when the case mentions delivery fee overrides.
Every campaign case needs an active Global Entity.
```

**Source path:**

```text
src/logged/dps/assignments/campaigns/time-recurring/create-lunch-campaign.case
```

**Author-facing case file:**

```text
Create a daily lunch campaign with override components.

Use the delivery fee override component "Smoke Campaign DF".
Open Campaigns.
Create a new campaign.
Fill "Campaign Name" with "Smoke Lunch Campaign".
Select customer location "Lisbon".
Set the campaign start date to "2026-06-01".
Set the campaign end date to "2026-06-30".
Repeat the campaign daily from "12:00" to "14:00".
Set the Delivery Fee override component to "Smoke Campaign DF".
Save the campaign.
The saved confirmation should appear.
The Campaigns table should contain "Smoke Lunch Campaign".
```

**Generated canonical Gherkin:**

```gherkin
@id.dps.assignment.campaign.time-recurring.create-lunch-campaign
@dps
@campaigns
@staging
@persona.dps-write
@fixture.context.active-geid
@fixture.components.campaign-overrides
Feature: Time-recurring campaign assignments

  Scenario: Pricing operator creates a daily lunch campaign with override components
    Given the compiled DPS context is prepared for "dps.assignment.campaign.time-recurring.create-lunch-campaign"
    And the delivery fee override component "Smoke Campaign DF" exists
    When I open Campaigns
    And I create a new campaign
    And I fill the "Campaign Name" field with "Smoke Lunch Campaign"
    And I select customer location "Lisbon"
    And I set the campaign start date to "2026-06-01"
    And I set the campaign end date to "2026-06-30"
    And I repeat the campaign daily from "12:00" to "14:00"
    And I set the Delivery Fee override component to "Smoke Campaign DF"
    And I save the campaign
    Then the saved confirmation is visible
    And the Campaigns table contains "Smoke Lunch Campaign"
```

**Intent tuple:**

```json
{
  "verb": "create",
  "entity": "campaign",
  "modifiers": ["time-recurring", "lunch", "override-components"],
  "values": {
    "name": "Smoke Lunch Campaign",
    "customerLocation": "Lisbon",
    "startDate": "2026-06-01",
    "endDate": "2026-06-30",
    "recurrence": { "type": "daily", "from": "12:00", "to": "14:00" },
    "deliveryFeeOverrideComponent": "Smoke Campaign DF"
  }
}
```

**Macro sketch:**

```text
campaign.create.timeRecurringWithOverrides
  -> guards.requireDpsWritePersona
  -> context.ensureActiveGlobalEntity
  -> fixtures.ensureDeliveryFeeOverrideComponent
  -> navigation.open("Campaigns")
  -> record.createNew("Campaign")
  -> form.fillByLabel("Campaign Name")
  -> form.selectCustomerLocation
  -> form.setDateRange
  -> form.setDailyTimeRecurrence
  -> componentPicker.selectDeliveryFeeOverride
  -> record.save
  -> assertions.notification.saved
  -> assertions.table.campaigns.containsRow
```

### S-007 - Filter vendors and open row details

**Source basis:** Vendor validation uses vendor filters and a vendor listing/detail workflow.

**Source path:**

```text
src/logged/dps/validate/vendors/filter-vendor-list.case
```

**Author-facing case file:**

```text
Filter the vendor validation list.

Open Validate.
Choose Vendors.
Fill "Vendor IDs" with "12345".
Run the vendor search.
The Vendors table should contain vendor "12345".
Open details for vendor "12345".
The vendor details panel should appear.
```

**Generated canonical Gherkin:**

```gherkin
@id.dps.validate.vendors.filter-vendor-list
@dps
@validate
@vendors
@staging
@persona.dps-read
@read-only
Feature: Vendor validation

  Scenario: Pricing reader filters the vendor validation list and opens row details
    Given the compiled DPS context is prepared for "dps.validate.vendors.filter-vendor-list"
    When I open Validate
    And I choose Vendors
    And I fill the "Vendor IDs" field with "12345"
    And I run the vendor search
    Then the Vendors table contains "12345"
    When I open details for vendor "12345"
    Then the vendor details panel is visible
```

**Macro sketch:**

```text
validate.vendors.filterAndOpenDetails
  -> guards.requireReadAccess
  -> navigation.open("Validate")
  -> navigation.choose("Vendors")
  -> form.fillByLabel("Vendor IDs", vendorId)
  -> action.runSearch
  -> assertions.table.vendors.containsRow(vendorId)
  -> rowActions.openDetails(vendorId)
  -> assertions.panel.visible("Vendor Details")
```

### S-008 - Calculate pricing output in DPS Validator

**Source basis:** DPS Validator allows pricing calculations using customer, vendor, and order details, then displays output sections.

**Source path:**

```text
src/logged/dps/validate/dps-validator/calculate-customer-price.case
```

**Author-facing case file:**

```text
Calculate customer pricing in the DPS Validator.

Open Validate.
Choose DPS Validator.
Fill "Customer ID" with a test customer.
Fill "Vendor ID" with a test vendor.
Fill the order location with a valid test address.
Run the calculation.
The pricing output should appear.
The Delivery Fee output should appear.
The Service Fee output should appear.
The assignment explanation should appear.
```

**Generated canonical Gherkin:**

```gherkin
@id.dps.validate.dps-validator.calculate-customer-price
@dps
@validate
@dps-validator
@staging
@persona.dps-read
@read-only
@fixture.validator-test-customer
@fixture.validator-test-vendor
Feature: DPS Validator

  Scenario: Pricing reader calculates customer pricing output
    Given the compiled DPS context is prepared for "dps.validate.dps-validator.calculate-customer-price"
    And a validator test customer is available
    And a validator test vendor is available
    When I open Validate
    And I choose DPS Validator
    And I fill the "Customer ID" field with the validator test customer
    And I fill the "Vendor ID" field with the validator test vendor
    And I fill the order location with a valid test address
    And I run the calculation
    Then the pricing output is visible
    And the Delivery Fee output is visible
    And the Service Fee output is visible
    And the assignment explanation is visible
```

**Macro sketch:**

```text
validator.calculate.customerPricing
  -> guards.requireReadAccess
  -> fixtures.ensureValidatorCustomer
  -> fixtures.ensureValidatorVendor
  -> navigation.open("Validate")
  -> navigation.choose("DPS Validator")
  -> form.fillCustomerId
  -> form.fillVendorId
  -> form.fillOrderLocation
  -> action.runCalculation
  -> assertions.validator.outputVisible
  -> assertions.validator.deliveryFeeVisible
  -> assertions.validator.serviceFeeVisible
  -> assertions.validator.assignmentExplanationVisible
```

### S-009 - Disposable component row disappears after deletion

**Source basis:** DPS component listing pages expose row actions. This sample is intentionally staged and fixture-owned because deletion is destructive.

**Source path:**

```text
src/logged/dps/components/delivery-fee/flat/delete-disposable-row.case
```

**Author-facing case file:**

```text
Delete a disposable flat Delivery Fee component.

For this case only, use a disposable component created by the fixture.
Do not delete manually-created components.

Open Price Schemes.
Choose Components.
Choose Delivery Fee.
Find the disposable component row.
Open actions for the disposable component row.
Choose Delete.
Confirm deletion.
The deleted confirmation should appear.
The Delivery Fee table should not contain the disposable component name.
```

**Generated canonical Gherkin:**

```gherkin
@id.dps.component.delivery-fee.flat.delete-disposable-row
@dps
@price-schemes
@delivery-fee
@staging
@persona.dps-write
@destructive
@fixture.disposable-delivery-fee-component
Feature: Flat Delivery Fee component cleanup

  Scenario: Pricing operator deletes a disposable Delivery Fee component
    Given the compiled DPS context is prepared for "dps.component.delivery-fee.flat.delete-disposable-row"
    And a disposable Delivery Fee component exists
    When I open Price Schemes
    And I choose Components
    And I choose Delivery Fee
    And I find the disposable component row
    And I open actions for the disposable component row
    And I choose Delete
    And I confirm deletion
    Then the deleted confirmation is visible
    And the Delivery Fee table does not contain the disposable component name
```

**Macro sketch:**

```text
component.deliveryFee.flat.deleteDisposable
  -> guards.requireNoProductionWrite
  -> guards.requireDisposableFixture
  -> navigation.priceSchemes.components.deliveryFee
  -> table.findRow(disposableComponentName)
  -> rowActions.open
  -> rowActions.choose("Delete")
  -> dialog.confirm
  -> assertions.notification.deleted
  -> assertions.table.deliveryFee.notContainsRow(disposableComponentName)
```

**Catalog notes:**

- This tests a disappearance assertion, but it must be safety-governed.
- The compiler should reject destructive cases without an approved disposable fixture.

## 7. Scenario backlog, rewritten in current style

| ID | Source-style scenario seed | Likely macro | Notes |
|---|---|---|---|
| B-001 | Request staging access using `GLOBAL`. | `access.request.stagingGlobal` | Likely outside DPS dashboard automation unless Service Desk is in scope. |
| B-002 | Create a flat Minimum Order Value component and assert the row appears. | `component.mov.flat.create` | Similar to flat Delivery Fee. |
| B-003 | Create a percentage Service Fee with min and max caps. | `component.serviceFee.percentage.create` | Good for cap validation. |
| B-004 | Create a Fleet Delay Fee with percentage mode and intervals. | `component.fleetDelay.percentage.create` | Interval-heavy macro. |
| B-005 | Create a Basket Value delivery deal with multiple ranges. | `component.basketValue.create` | Strong data-table candidate. |
| B-006 | Create an Automatic Assignment using existing components and vendor filters. | `assignment.asa.create` | Requires fixture components and vendor groups. |
| B-007 | Add a Service Fee component override to an ASA. | `assignment.override.serviceFee.create` | Good for composable action/entity mapping. |
| B-008 | Upload HungerStation basket-value co-funding CSV and assert upload result. | `coFunding.hsBasketValue.uploadCsv` | Needs file fixture and upload safety. |
| B-009 | Create a standard experiment with two variants. | `experiment.standard.create` | Good for nested sections and priority handling. |
| B-010 | Search for a saved comment and assert matching component row. | `comments.search` | User-visible search behavior. |

## Appendix A. Deprecated patterns from older drafts

The following patterns should be treated as stale in future DPS sample files.

### A.1 Author-maintained long tag blocks

Deprecated as source:

```gherkin
@id.dps.assignment.campaign.time-recurring.create
@area.campaigns
@persona.dps-write
@env.staging
@tier.p1
@fixture.components.campaign-overrides
Scenario: Pricing operator creates a daily lunch campaign with override components
```

Preferred source:

```text
Create a daily lunch campaign with override components.

Use the delivery fee override component "Smoke Campaign DF".
Open Campaigns.
Create a new campaign.
Fill "Campaign Name" with "Smoke Lunch Campaign".
Repeat the campaign daily from "12:00" to "14:00".
Save the campaign.
The Campaigns table should contain "Smoke Lunch Campaign".
```

The compiler may still emit the long tags in generated Gherkin.

### A.2 Machine configuration as author-facing inheritance

Deprecated as source:

```text
scope file contains machine metadata such as env, persona, fixtures, and tier
```

Preferred source:

```text
All cases in this folder are about Delivery Fee components.
Start from Price Schemes.
Choose the Components tab.
Use unique smoke-test component names.
Created components must be disposable or cleaned up by the test system.
```

### A.3 Generated Gherkin shown without labeling

Going forward, every Gherkin block in this document should be labeled as generated canonical Gherkin. This avoids suggesting that non-technical authors need to maintain raw Gherkin tags and step definitions directly.

### A.4 Raw Playwright-like source text

Deprecated source:

```text
Click getByRole('button', { name: 'Save' }).
Wait for networkidle.
Assert .Mui-error is visible.
```

Preferred source:

```text
Save the component.
The "Base Component Name" field should show required validation.
```

## Appendix B. Concern register

| ID | Concern | Status | Current response |
|---|---|---|---|
| SC-001 | Samples need approved staging fixtures. | Open | Keep placeholder data until fixture catalog exists. |
| SC-002 | The source language may become too verbose. | Open | Use macros for repeated clusters; keep UI leaves for high-risk interactions. |
| SC-003 | Folder context could become hidden magic. | Mitigated | Context fragments are explicit, previewable, and included in diagnostics. |
| SC-004 | Overrides could happen accidentally. | Mitigated | Sensitive fields require explicit override phrases. |
| SC-005 | UI micro-stories may test implementation. | Mitigated | Lint raw selectors, DOM terms, component-library names, and waits. |
| SC-006 | Generated Gherkin might drift from source. | Open | Treat generated files as build artifacts; source AST and plan manifest are authoritative. |
| SC-007 | Destructive tests may delete real data. | Open | Require disposable fixtures and no-production-write guards. |
| SC-008 | Markdown preview compatibility matters. | Integrated | This version uses GFM headings, pipe tables, and fenced code blocks only. |
| SC-009 | Older DPS Markdown still looked like hand-authored Gherkin. | Integrated | v0.6 reframes Gherkin as generated output and rewrites samples around source fragments/cases. |

## Appendix C. Open questions

1. What exact file extensions should context fragments and case files use?
2. Should generated Gherkin be checked into the repository or emitted only into `.generated` during build?
3. Should Cucumber reports show the readable generated steps or a compact plan-dispatch step?
4. How strict should the allowed phrase vocabulary be in the first prototype?
5. Which UI micro-story phrases should be aliases, and which should be rejected?
6. Which fields require explicit override in every case: persona, environment, auth mode, mutability, safety, owner, tier?
7. Which deletion/update scenarios are safe enough for continuous health checks?
8. How will the system preview the effective inherited context for a case in the IDE?
9. How much of the DPS manual should become scenario seeds versus documentation-only reference?
10. How should the compiler handle intentional UX changes that rename fields or move screens?

## Appendix D. Change log

| Version | Date | Notes |
|---|---|---|
| 0.1 | 2026-05-27 | Initial DPS scenario companion grounded in the DPS user manual. |
| 0.2 | 2026-05-27 | Added inherited metadata and shorter local case markers. |
| 0.3 | 2026-05-27 | Added Vite plugin compiler and generated artifact model. |
| 0.4 | 2026-05-27 | Replaced machine-oriented scope examples with human-language context fragments. |
| 0.5 | 2026-05-27 | Added explicit overrides and concrete UI micro-story guidance. |
| 0.6 | 2026-05-27 | Current-state refresh: author-facing source is now controlled human-language context/case files; generated Gherkin is clearly marked as output; stale YAML/tag-first patterns are deprecated; detailed samples are rewritten around UI micro-stories and Vite-plugin compilation. |

## Appendix E. DPS manual source map

| Manual area | Pages used | Scenario coverage |
|---|---:|---|
| Introduction and DPS concept | 4 | General domain framing. |
| Production and staging access | 6-14 | Logged/staging context, dashboard access, selected Global Entity. |
| Pricing setup workflow and assignment hierarchy | 17-19 | Component-before-assignment model and assignment context. |
| DPS comments | 21-22 | Save comment prompt and tooltip behavior. |
| Customer attribute conditions and vendor filters | 34-36 | Campaign targeting and vendor validation. |
| Components and Create New Component | 39-40 | Shared component creation macro. |
| Delivery Fee | 42-44 | Flat and distance-based Delivery Fee samples. |
| Minimum Order Value | 46-53 | Backlog samples for MOV. |
| Fleet Delay Fee | 55-59 | Backlog samples for Fleet Delay Fee. |
| Basket Value | 61-63 | Backlog samples for Basket Value deals. |
| Service Fee | 65-67 | Backlog samples for percentage Service Fee. |
| Automatic Assignment | 90-96 | Backlog sample for ASA creation. |
| Component Overrides | 99-101 | Campaign override and assignment override samples. |
| Campaigns | 134-142 | Time-recurring campaign sample. |
| Validate and Vendors | 218-219 | Vendor filtering and row details sample. |
| DPS Validator input/output | 223-224 | Pricing output sample. |
