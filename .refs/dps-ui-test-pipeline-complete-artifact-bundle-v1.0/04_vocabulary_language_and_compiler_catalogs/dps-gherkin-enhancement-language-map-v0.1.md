# DPS Gherkin Enhancement Language Map v0.1

Generated: 2026-05-27 10:38 UTC

Baseline inputs:

- Primary strategy baseline: `ui-test-pipeline-living-strategy-v0.9`.
- Scenario/sample baseline: `dps-natural-language-scenario-samples-v0.6`.
- Stakeholder source-spec corpus: `dps-human-written-spec-samples-v0.2`.
- Business/manual source: `DPS User Manual (1).pdf`.

This document maps the controlled language needed to describe the current DPS stakeholder-facing sample specs. It is intentionally shaped for a Vite plugin that parses human-language folder context fragments and case files, resolves inherited metadata, expands build-time macros, and emits canonical Gherkin/Cucumber/Playwright artifacts.

## 1. Executive summary

The DPS manual and generated sample corpus show a highly repetitive UI language. Most author-written stories can be described with a small controlled vocabulary: navigation, selection, field input, boolean controls, dynamic interval rows, file upload/download, search/filter, save/comment prompts, table assertions, priority reordering, and validator output inspection.

The important architectural conclusion is that the Gherkin enhancement should not be a fork of Gherkin. It should be a build-time source language compiled by the Vite plugin into ordinary Gherkin and Cucumber-JS support code. The human source can be concise and UI-facing, while the generated artifacts can be verbose, canonical, tag-rich, and deterministic.

Estimated shape of the enhancement:

- **25-35 generic source grammar patterns** should cover the majority of human-written action lines.
- **20-30 custom parameter types** should cover most domain nouns and values.
- **25-40 domain macros** should cover repeated DPS workflows such as opening component forms, saving with comments, configuring intervals, reordering priority, uploading CSV files, and using the Validator.
- **15-25 generic Cucumber step definitions** can be generated or shared if the plugin emits canonical Gherkin instead of one-off step text.
- A rough, non-benchmark estimate is that **75-85% of the current sample corpus** can be handled by generic grammar plus catalogs, while the remaining **15-25%** requires specialized macros, validation rules, or domain-specific handlers.

## 2. Corpus summary

| Item | Count / value |
| --- | --- |
| Selected slide-based files | 121 |
| Human-written case samples | 118 |
| Context/vocabulary samples | 3 |
| Runtime-candidate cases | 114 |
| Manual source | DPS User Manual (1).pdf |
| Recommended generated target | Canonical Gherkin + Cucumber support + Playwright execution plans |

## 3. Proposed source-language statement types

| Statement type | Purpose | Example | Compiler output |
| --- | --- | --- | --- |
| Context statement | Inherited metadata and runtime assumptions | Use staging and an active Global Entity. | context.set(environment=staging, geid=active) |
| Override statement | Explicitly change inherited metadata | For this case only, use production. | context.override(environment=production) |
| UI action statement | Describe a visible user action | Fill "Base Component Name" with a unique value. | action.fill(field=Base Component Name, value=unique) |
| Domain action statement | Describe a product-level action that expands to UI leaves | Create a flat Delivery Fee component. | macro.component.create(type=delivery-fee, mode=flat) |
| Optional branch | Handle optional prompts or conditional UI | When the save-comment prompt appears, write a short reason. | branch.ifVisible(prompt=save-comment) |
| Expectation statement | Describe visible outcome | The Delivery Fee table should contain the unique component name. | assert.tableContains(table=Delivery Fee, row=uniqueComponentName) |
| Data block | Describe repeated ranges/rows | Set Drive Distance thresholds: table... | collection.setRows(kind=distanceThresholds, rows=...) |

## 4. Verb family map

| Family | Canonical verbs / phrases | Example source language | Intent family | Generated Gherkin shape |
| --- | --- | --- | --- | --- |
| Context / inheritance | start from, use, for this folder only, for this case only, override, do not | Use staging and an active Global Entity.<br>For this case only, use production.<br>Do not mutate application data. | context.set / context.override / safety.guard | Given I use <environment> / Given I am a <persona> / Given mutation is <policy> |
| Navigation | open, go to, access | Open "Price Schemes".<br>Open the DH Ops Portal.<br>Go to the Validate tab. | navigation.open(surface/tab/page) | When I open the <surface> tab/page |
| Choice / selection | choose, select, pick | Choose "Delivery Fee".<br>Select the Country dropdown.<br>Select an AB Test. | selection.choose(option, control?) | When I choose <option> from <control> |
| Button / command activation | press, click, continue, request | Press "Dynamic Pricing Service Dashboard".<br>Click "Continue to review".<br>Request access. | command.invoke(button/link/menuItem) | When I press <buttonName> |
| Text and numeric input | fill, input, enter, write | Fill "Base Component Name" with a unique value.<br>Enter a vendor code.<br>Write a short reason for the change. | field.fill(field, value) | When I fill <fieldName> with <value> |
| Configuration / value setting | set, configure, define, adjust | Set Drive Distance range.<br>Configure the Campaign customer attributes condition.<br>Define an Experiment Hypothesis. | config.set(entity, property, value) | When I set <property> to <value> |
| Boolean controls | check, uncheck, tick, untick, toggle, activate, enable, disable | Check the Flat Delivery Fee box.<br>Toggle unequal traffic split.<br>Activate Experiment ON. | boolean.set(control, state) | When I turn <control> on/off |
| Collection editing | add, remove, create, delete | Add More Intervals.<br>Remove an unwanted range.<br>Create a new component. | collection.add/remove(kind) | When I add/remove a <rowKind> |
| Persistence / cancellation | save, cancel, submit, review | Save the component configuration.<br>Cancel to drop the configuration.<br>Review your access request. | record.save / record.cancel / workflow.review | When I save <entity> |
| Search / filter | search, filter, find | Search for the comment text.<br>Filter Vendors in the Validate tab.<br>Add Filter. | table.filter / search.query | When I filter <table> by <filterType> with <value> |
| File handling | download, choose file, upload, import | Download Template.<br>Choose CSV File.<br>Upload CSV File.<br>Import ASA as target groups. | file.download/upload/import(kind) | When I upload <fileKind> from <path> |
| Priority ordering | edit priority, reorder, drag, move | Open Edit Priority.<br>Drag the assignment to a new priority position.<br>Reorder Campaign priority. | priority.reorder(entity, from, to) | When I move <record> to priority <position> |
| Validation / simulation | validate, run, calculate, simulate, inspect | Open DPS Validator.<br>Add Customer, Subscription and Order Details.<br>Inspect DPS Validator output. | validator.run(inputs) / validator.inspect(output) | When I run the DPS Validator with <inputSet> |
| Assertions / expectations | see, should appear, should contain, is visible, appears, matches | The save-comment prompt should appear.<br>The table should contain the created record.<br>Fee Details are visible. | assert.visible / assert.tableContains / assert.valueMatches | Then I should see <thing> / Then <table> should contain <row> |

## 5. Domain taxonomy

### 5.1 Product-area taxonomy

| Taxonomy key | Meaning |
| --- | --- |
| access | Ops Portal access, DPS dashboard launch, country and Global Entity selection |
| comments | save-comment prompt, listing tooltip, configuration-page comment |
| price-schemes.components | component creation and configuration |
| assignments.automatic-assignment | ASA creation, conditions, recurrence, priority |
| assignments.component-overrides | override rules and priority |
| assignments.subscriptions | subscription rule creation and priority |
| assignments.campaigns | campaign creation, customer attributes, priority |
| assignments.experiments | standard, incentive, subscriber, switchback, MAB, partial experiments |
| validate.vendors | vendor filtering and vendor/scheme/component detail inspection |
| validate.validator | customer/order inputs and pricing output inspection |
| validate.co-funding | HS basket-value co-funding CSV upload |
| external.access-request | Service Desk access-request flow; usually non-runtime |

### 5.2 Component taxonomy

| Component type | Modes / variations to support |
| --- | --- |
| Delivery Fee | distance-based, flat |
| Minimum Order Value | flat, drive distance/time, fleet delay, flat SBF, distance-based SBF |
| Fleet Delay Fee | percentage, absolute |
| Basket Value | basket value ranges and delivery-fee surcharge/discount |
| Service Fee | absolute, percentage with min/max caps |
| Priority Fee | percentage of DBDF plus Fleet Delay, with optional caps |
| Saver Fee | percentage of DBDF with optional caps |
| Bad Weather Surcharge | component and override workflows |
| Long Distance Fee | component workflow |
| Payment Method Fee | component and override workflows |
| Logistics Fee | absolute, percentage with optional caps |

### 5.3 Assignment and experiment taxonomy

| Entity family | Examples / notes |
| --- | --- |
| Automatic Assignment / ASA | associate vendors with pricing schemes; conditions include vertical, location, time, HVA, daily/weekly recurrence |
| Component Override | override selected component configuration for vendors or country-level context; supports priority |
| Subscription | subscription rule creation, benefits, funding, priority, conditions |
| Campaign | campaign rule creation, incentive setup, customer attributes, priority |
| Experiment | standard, incentive, subscriber, switchback, multi-armed bandit, partial, concurrent |
| Vendor filter | AB Test, Activation Date, Chain ID, Chain Name, Customer Types, Delivery Types, Key Account, Marketing Tag, Name, Tags, Vendor IDs, Vertical Type, Zone IDs, Zone Names |
| Conditions | HVA, customer attributes, location, time recurrence, date/time windows, order count, days since order, subscriber state |
| Priority | edit priority, move/reorder, assert new order |

## 6. Interaction type catalog

| Interaction type | Description | Representative language |
| --- | --- | --- |
| Tab/page navigation | Open tab/page/menu by visible label | open "Price Schemes"; open "Validate" |
| Modal/dialog/drawer workflow | Create forms, save-comment prompts, editors | create a component; save-comment prompt appears |
| Form filling | Fill text/number/date/time fields | fill Base Component Name; set Start Time |
| Dropdown/combobox selection | Select country, GEID, component type, AB Test, objective, HVA | select Global Entity ID; choose Delivery Fee |
| Checkbox/toggle/radio | Boolean controls and mode choices | check Flat Delivery Fee; toggle Activate Experiment ON |
| Dynamic rows/intervals | Add/remove interval rows and fill ranges | add interval; set thresholds; remove range |
| Tables/listing pages | Assert rows, inspect tooltips, open actions menu | table contains record; hover comment tooltip |
| Search/filter | Search comments, add vendor filters, filter tables | filter Vendors by Vendor ID |
| Priority editor | Drag/move items to define priority | move ASA to priority 1 |
| File upload/download | Templates and CSV uploads | download template; choose CSV file; upload CSV file |
| Validator input/output | Simulate real pricing scenario and inspect output | fill longitude/latitude, vendor, basket value; inspect Fee Details |
| Access request wizard | External Service Desk flow | select application, namespace, permission, review request |

## 7. Recommended custom parameter types

| Parameter type | Allowed values / resolver source |
| --- | --- |
| environment | production / staging |
| persona | dps-read / dps-write / public visitor / logged-in Ops Portal user |
| productArea | access / price-schemes / assignments / validate / comments / external |
| surface | DPS Dashboard / Ops Portal / Price Schemes / Components / Validate / Vendors / Validator |
| componentType | Delivery Fee / Minimum Order Value / Fleet Delay / Basket Value / Service Fee / Priority Fee / Saver Fee / Bad Weather Surcharge / Long Distance Fee / Payment Method Fee / Logistics Fee |
| assignmentType | Automatic Assignment / Component Override / Subscription / Campaign / Experiment |
| experimentType | Standard / Incentive / Subscriber / Switchback / Multi-Armed Bandit / Partial |
| fieldName | visible field label from per-surface UI catalog |
| buttonName | visible button/link/menu item label |
| filterType | Vendor ID / Chain ID / Activation Date / Zone ID / Vertical Type / AB Test / Tags / Marketing Tag / Delivery Type / Customer Type |
| amount | numeric money/fee value with decimal support |
| percentage | numeric percentage value |
| timeValue | HH:mm or locale-specific time value |
| dateValue | YYYY-MM-DD or controlled date alias |
| uniqueText | generated unique test value seeded by case id |
| rowRef | table row identity, usually the generated name or ID |
| fileKind | CSV template / basket-value co-funding CSV |
| outputSection | Fee Details / Assignments / JSON / error message / validation summary |

## 8. Gherkin enhancement model

The author source should stay human-oriented and not carry long tags or raw selectors. The Vite plugin should compile source text into an intermediate intent model, then into generated Gherkin. The generated Gherkin can be verbose because it is not the primary authoring surface.

### 8.1 Human source example

```text
Create a flat Delivery Fee component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Delivery Fee".
Fill "Base Component Name" with a unique value like "Sample flat Delivery Fee".
Check the Flat Delivery Fee box.
Fill "Delivery Fee" with a valid amount like "2.50".
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation appears.
The Delivery Fee table contains the unique component name.
```

### 8.2 Intermediate intent model

```json
{
  "caseId": "dps.price-schemes.components.delivery-fee.flat.create",
  "context": {
    "auth": "logged",
    "environment": "staging",
    "geid": "active",
    "persona": "dps-write"
  },
  "intent": [
    {
      "type": "navigation.open",
      "surface": "Price Schemes"
    },
    {
      "type": "navigation.open",
      "surface": "Components"
    },
    {
      "type": "selection.choose",
      "entity": "componentType",
      "value": "Delivery Fee"
    },
    {
      "type": "field.fill",
      "field": "Base Component Name",
      "value": {
        "kind": "uniqueText",
        "like": "Sample flat Delivery Fee"
      }
    },
    {
      "type": "boolean.set",
      "control": "Flat Delivery Fee",
      "state": true
    },
    {
      "type": "field.fill",
      "field": "Delivery Fee",
      "value": "2.50"
    },
    {
      "type": "record.saveWithComment",
      "comment": {
        "kind": "generatedReason"
      }
    },
    {
      "type": "assert.notification",
      "name": "save confirmation"
    },
    {
      "type": "assert.tableContains",
      "table": "Delivery Fee",
      "row": {
        "ref": "unique component name"
      }
    }
  ]
}
```

### 8.3 Generated Gherkin shape

```gherkin
@generated
@area.price-schemes.components
@component.delivery-fee
@mode.flat
@persona.dps-write
@env.staging
Feature: Delivery Fee components

  Background:
    Given I am a logged-in DPS write user
    And I use staging
    And I select an active Global Entity

  Scenario: Create a flat Delivery Fee component
    When I open the "Price Schemes" surface
    And I open the "Components" surface
    And I choose the "Delivery Fee" component type
    And I fill the "Base Component Name" field with a unique value like "Sample flat Delivery Fee"
    And I turn the "Flat Delivery Fee" checkbox on
    And I fill the "Delivery Fee" field with "2.50"
    And I save the component configuration with a generated comment
    Then I should see a save confirmation
    And the "Delivery Fee" table should contain the unique component name
```

## 9. Macro catalog seed

| Macro family | Responsibility |
| --- | --- |
| context.logged.dps | Resolve logged-in/staging/GEID context inherited from folders. |
| navigation.openDpsDashboard | Open Ops Portal, launch DPS Dashboard, verify dashboard visible. |
| context.selectGlobalEntity | Choose country and GEID, then validate selected context. |
| component.openCreateForm | Open Price Schemes > Components > component type > Create New Component. |
| component.configure.<type> | Specialized component setup for DF, MOV, Fleet Delay, Service Fee, etc. |
| record.saveWithComment | Save record, handle optional comment prompt, assert saved state. |
| table.assertRecordVisible | Locate created/updated record in a listing table. |
| assignment.openCreateFlow | Open ASA/subscription/campaign/experiment/override creation flow. |
| assignment.configureFilters | Add vendor group filters and condition parameters. |
| priority.reorder | Open priority editor and move a record to a target position. |
| experiment.configureVariants | Configure variants, target groups, traffic split, rounding logic. |
| validator.runScenario | Fill Validator customer/order/subscription inputs and calculate output. |
| validator.inspectOutput | Assert fee details, assignment IDs, component links, JSON visibility. |
| coFunding.uploadCsv | Download template, choose CSV, upload, assert upload result. |

## 10. Resolver and compiler architecture

```text
source folder traversal
  -> collect human-language context fragments
  -> parse case files into statement AST
  -> normalize verbs, nouns, synonyms, and visible labels
  -> resolve inherited context and explicit overrides
  -> map statements to typed intent tuples
  -> validate against domain catalog and UI catalog
  -> expand macros into execution-plan nodes
  -> emit generated Gherkin, Cucumber support, Playwright plans, and diagnostics
```

### 10.1 Resolver precedence

```text
1. Explicit local override in the current case
2. Explicit folder-level context fragment
3. Parent folder context fragments, nearest first
4. Project defaults
5. Compiler error if required context remains ambiguous
```

### 10.2 Selector resolution rule

Source specs should mention visible UI concepts, not selectors. The compiler should resolve visible labels through a UI catalog scoped by surface, component type, and entity. For example, `Fill "Delivery Fee"` inside `Delivery Fee / flat` can resolve differently from the same label inside another surface if necessary.

## 11. Implementation estimate

| Layer | Estimated size | Notes |
| --- | --- | --- |
| Core grammar | 25-35 patterns | Imperative action lines, expectations, context and override lines, optional branches, simple data blocks. |
| Custom parameter types | 20-30 types | Environment, persona, surface, component type, assignment type, experiment type, field, filter, amount, date/time, unique text, row ref. |
| Domain macro families | 25-40 macros | Most macros are repeated DPS workflows, not one macro per slide. |
| UI catalog entries | 50-100 initial entries | Visible labels, roles, tabs, dialogs, fields, buttons, tables, output sections. |
| Generated step definitions | 15-25 generic definitions | If the plugin canonicalizes source statements before emitting Gherkin. |
| Specialized handlers | 10-20 initial handlers | CSV upload, priority drag/drop, validator output, experiment variants, recurrence, customer attributes. |

### 11.1 Suggested delivery phases

| Phase | Scope | Expected payoff |
| --- | --- | --- |
| MVP | Context fragments, navigation, fill/set/select/check/save, comments, table-visible assertions, component creation for main component types. | Demonstrates the human-friendly API and covers many component workflow samples. |
| Phase 2 | Dynamic intervals/ranges, vendor filters, priority editor, assignment flows, generated data tables. | Covers ASA, overrides, subscriptions, campaigns, and many experiment setup screens. |
| Phase 3 | Validator, CSV upload, experiment variant/traffic split, customer attributes, error/validation assertions. | Covers the more specialized flows and turns the DSL into a real health-check authoring surface. |
| Phase 4 | Linting, duplicate detection, ambiguity resolution, preview diagnostics, source-to-Gherkin traceability. | Makes it safe for non-technical stakeholders to author specs at scale. |

## 12. What should be rejected by the language

```text
Reject raw CSS, XPath, DOM class names, component internals, network calls, arbitrary sleeps, hidden database setup, and unscoped ambiguous labels.
Reject: Click ".MuiButton-root:nth-child(3)".
Accept: Press "Save" in the Delivery Fee component editor.
Reject: Wait 500 milliseconds.
Accept: The save-comment prompt should appear.
Reject: Assert the toast has class "success".
Accept: A save confirmation appears.
```

## 13. Open questions

- Should `click` be accepted as a synonym but normalized to `press`, or should the authoring style prefer `press` for buttons and `open` for navigation?
- Should generated Gherkin include all inherited context as `Background` steps, or should it include only runtime-relevant context while placing the rest in tags/annotations?
- Should table and interval data be written as natural-language lines first, or should the source language allow lightweight Markdown tables for thresholds and variants?
- How strict should the compiler be when the same visible label exists on more than one active surface?
- Should the first implementation target Cucumber-JS as runner, or should the Vite plugin generate Playwright Test files that embed Gherkin-compatible reports?

## 14. Next artifact to produce

The next practical artifact should be a real `language-catalog.json` used by the Vite plugin. The JSON generated with this document is a seed, not a final schema. The plugin can use it to validate source statements, drive autocomplete, show diagnostics, and generate canonical Gherkin.
