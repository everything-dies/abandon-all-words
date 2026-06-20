# DPS Natural-Language Scenario Samples

**Version:** 0.5  
**Prepared date:** 2026-05-27  
**Status:** Secondary living draft  
**Primary strategy document tracked:** `ui-test-pipeline-living-strategy-v0.9`  
**Source document analyzed:** `DPS User Manual (1).pdf`  
**Purpose:** Create realistic sample scenarios that stress-test the controlled Gherkin DSL, composable intent mapping, macro expansion, and Playwright execution model described in the primary strategy document.

> This is a companion living document. It should evolve independently from the strategy document, but it must continue to track the assumptions and terminology of `ui-test-pipeline-living-strategy-v0.9`. Version 0.1 was originally grounded against `ui-test-pipeline-living-strategy-v0.5`; version 0.2 adopted the metadata-inheritance refinement introduced in the primary strategy v0.6; version 0.3 adopted the Vite plugin compiler and generated-artifact model introduced in primary strategy v0.7; version 0.4 adopted the v0.8 refinement that inheritable context is expressed as human-language fragments rather than YAML or TypeScript scope files; version 0.5 adopts the v0.9 refinements for explicit overrides and concrete behavioral UI micro-stories.

## Contents

- [0. Maintenance contract with the primary strategy document](#0-maintenance-contract-with-the-primary-strategy-document)
- [1. Source analysis summary](#1-source-analysis-summary)
- [2. Initial DPS DSL taxonomy](#2-initial-dps-dsl-taxonomy)
- [3. Mapping and macro conventions used in these samples](#3-mapping-and-macro-conventions-used-in-these-samples)
- [3.4 Human-language context fragments and inherited attributes](#34-human-language-context-fragments-and-inherited-attributes)
- [3.5 More idiomatic scenario metadata style](#35-more-idiomatic-scenario-metadata-style)
- [3.6 Vite plugin source-sugar examples](#36-vite-plugin-source-sugar-examples)
- [3.7 DPS folder structure as readable context](#37-dps-folder-structure-as-readable-context)
- [3.8 Explicit override fragments](#38-explicit-override-fragments)
- [3.9 Concrete UI micro-stories](#39-concrete-ui-micro-stories)
- [4. Detailed scenario samples](#4-detailed-scenario-samples)
- [5. Compact scenario backlog](#5-compact-scenario-backlog)
- [Appendix A. Scenario concern register](#appendix-a-scenario-concern-register)
- [Appendix B. Open questions](#appendix-b-open-questions)
- [Appendix C. Change log](#appendix-c-change-log)
- [Appendix D. Source page map](#appendix-d-source-page-map)

## 0. Maintenance contract with the primary strategy document

This companion document should be maintained alongside the strategy document, not merged into it by default.

The primary strategy document owns the architecture:

```text
Human-friendly DPS source syntax
  -> Vite plugin traversal and inherited context-fragment resolution
  -> source AST parsing
  -> generated canonical Gherkin
  -> typed intent tuple
  -> composable action/entity resolution
  -> macro expansion
  -> generated execution plan
  -> deterministic Playwright execution
```

This scenario document owns examples:

```text
DPS manual concept or workflow
  -> author-friendly natural phrasing
  -> context fragments and optional source-sugar case file
  -> generated canonical Gherkin scenario
  -> intent tuple sketch
  -> macro expansion sketch
  -> notes for catalog, selectors, fixtures, and validation
```

### 0.1 Edit policy

- Keep this document GitHub-flavored Markdown compatible.
- Use fenced code blocks for `gherkin`, `json`, `yaml`, `ts`, or `text` examples.
- Keep sample data as placeholders unless real test-safe fixture IDs are approved.
- Mark destructive or configuration-changing flows as `@env.staging` unless explicitly reviewed.
- Keep a scenario concern register rather than deleting unresolved ideas.

### 0.2 Relationship to `ui-test-pipeline-living-strategy-v0.9`

| Strategy concept in v0.9 | How this document applies it |
|---|---|
| Controlled language over free-form English | Every sample uses bounded DPS verbs, entities, modes, conditions, and fixtures. |
| Composable verb/entity resolution | Examples resolve phrases like `create flat delivery fee component` into verb + entity + mode + context. |
| Macro expansion after intent resolution | Every detailed sample includes an intent-to-plan macro sketch. |
| Directory-scoped context inheritance | Version 0.4 replaces machine-oriented scope examples with human-language context fragments. Version 0.5 requires explicit wording for sensitive overrides. |
| Vite plugin build-time compiler | Version 0.3 adds examples where DPS source sugar is compiled into canonical Gherkin, generated plan JSON, and runner metadata. Version 0.4 clarifies that folder-level context is also source sugar. Version 0.5 adds concrete UI micro-stories that still compile into semantic operations. |
| Fixtures over test dependencies | Samples reference fixtures such as active GEID, clean component name, vendor group, and customer profile. |
| Health tiers and safe execution | Write flows are staged; read/validate flows may later become production-safe health probes. |

## 1. Source analysis summary

The DPS manual is well suited to a controlled natural-language testing DSL because many workflows are repetitive and bounded. The same interaction pattern appears across multiple screens:

```text
open a DPS area
choose a tab or component type
create a new record
fill a meaningful name
choose a mode or type
add one or more intervals, filters, target groups, or conditions
save or cancel
validate that the record, fee, assignment, or output is shown
```

The manual also gives a strong domain model. DPS has pricing components, scheme assignments, component overrides, subscriptions, campaigns, experiments, validation screens, country/global-entity context, vendor filters, and customer/order details. These are good DSL entities because they are limited, repeated, and meaningful to business users.

The highest-value macro families are likely:

```text
context.*
component.create.*
assignment.create.*
assignment.priority.*
campaign.*
experiment.*
coFunding.*
validate.vendors.*
validator.pricing.*
comments.*
```

### 1.1 Early boundary recommendation

Do not start by generating all possible DPS scenarios. Start by turning the manual into a scenario seed library.

Each scenario seed should answer:

```text
What would a DPS operator naturally say?
What canonical Gherkin should that become?
What typed intent tuple should the compiler see?
Which macro expands it into deterministic steps?
Which fixture data is required?
Which source page or screen pattern supports the sample?
```

## 2. Initial DPS DSL taxonomy

This taxonomy is intentionally small and incomplete. It is a starting point for authoring and compiler experiments.

### 2.1 Personas and execution context

| Term | Canonical value | Notes |
|---|---|---|
| pricing operator | `persona.dpsWrite` | Can create and update configurations in staging. |
| pricing reader | `persona.dpsRead` | Can view and validate, but should not mutate data. |
| pricing admin | `persona.dpsAdmin` | Reserved for high-permission flows. |
| staging DPS | `env.staging` | Default for write scenarios. |
| production DPS | `env.production` | Use read-only validation unless explicitly approved. |
| active GEID | `context.globalEntityId` | Required before creating or validating most DPS records. |
| selected country | `context.country` | Relevant in production; staging has special behavior. |

### 2.2 Core entities

| Author term | Canonical entity | Example phrases |
|---|---|---|
| delivery fee | `component.deliveryFee` | flat delivery fee, distance based delivery fee |
| minimum order value | `component.minimumOrderValue` | flat MOV, fleet delay MOV, distance based MOV |
| service fee | `component.serviceFee` | percentage service fee, absolute service fee |
| basket value deal | `component.basketValue` | basket value delivery deal, BVD |
| fleet delay fee | `component.fleetDelayFee` | absolute fleet delay fee, percentage fleet delay fee |
| priority fee | `component.priorityFee` | priority fee percentage with min and max |
| saver fee | `component.saverFee` | saver fee percentage |
| automatic assignment | `assignment.asa` | ASA, automatic scheme assignment |
| component override | `assignment.componentOverride` | service fee override, payment method fee override |
| subscription rule | `assignment.subscription` | subscription benefit, subscriber discount |
| campaign | `assignment.campaign` | time-based campaign, customer attribute campaign |
| experiment | `assignment.experiment` | standard experiment, incentive experiment, subscriber experiment |
| vendor validation | `validate.vendors` | load vendors, filter vendor list |
| DPS validator | `validate.validator` | calculate pricing output for customer and vendor |

### 2.3 Core verbs

| Verb | Canonical action | Notes |
|---|---|---|
| open | `navigation.open` | Opens dashboard, tab, modal, or details page. |
| select | `context.select` | Selects country, GEID, tab, type, metric, or option. |
| create | `record.create` | Creates components, assignments, campaigns, experiments. |
| configure | `record.configure` | Fills fields or nested sections. |
| add | `collection.add` | Adds interval, filter, condition, target group, or parameter. |
| save | `record.save` | Persists current modal or page. |
| cancel | `record.cancel` | Drops current modal or page changes. |
| assign | `assignment.bind` | Binds components to vendors or schemes. |
| override | `assignment.override` | Overrides a component for a country or vendor scope. |
| prioritize | `priority.reorder` | Reorders ASA, subscription, campaign, or target group priority. |
| validate | `validation.run` | Loads vendors or calculates validator output. |
| upload | `file.upload` | Uploads CSV for basket-value co-funding. |
| activate | `record.activate` | Activates an experiment or toggle. |

### 2.4 Qualifiers and modifiers

| Modifier | Canonical qualifier | Example |
|---|---|---|
| flat | `mode.flat` | flat delivery fee, flat MOV |
| distance based | `mode.distanceBased` | distance based delivery fee |
| drive time based | `metric.driveTime` | drive time dependent MOV |
| drive distance based | `metric.driveDistance` | drive distance dependent MOV |
| percentage | `mode.percentage` | percentage service fee |
| absolute | `mode.absolute` | absolute fleet delay fee |
| with caps | `hasCaps.true` | min and max service fee values |
| with intervals | `hasIntervals.true` | threshold rows, value ranges |
| with customer attributes | `condition.customerAttributes` | value segmentation, frequency, reorder probability |
| for subscribers | `customer.subscriptionStatus=subscribed` | subscriber experiment or subscription benefit |
| for unsubscribed customers | `customer.subscriptionStatus=unsubscribed` | DPS Validator scenario |
| with COD | `paymentMethod=cashOnDelivery` | Payment Method Fee validation |

## 3. Mapping and macro conventions used in these samples

### 3.1 Phrase-to-intent shape

The controlled language should convert a phrase into a typed tuple rather than directly into a selector.

```text
create flat delivery fee component
```

should become:

```json
{
  "verb": "create",
  "entity": "component",
  "componentType": "deliveryFee",
  "mode": "flat"
}
```

Only after this tuple is validated should the macro layer expand it into browser operations.

### 3.2 Macro naming convention

Recommended macro names:

```text
<domain>.<operation>.<entity>[.<mode>]
```

Examples:

```text
context.select.globalEntity
component.create.deliveryFee.flat
component.create.deliveryFee.distanceBased
component.create.minimumOrderValue.flat
assignment.create.asa
assignment.priority.reorder
campaign.create.withTimeRecurrence
experiment.create.standard
coFunding.upload.hungerStationBasketValueCsv
validate.vendors.loadByFilter
validator.calculate.customerPricing
```

### 3.3 Scenario format

Each detailed sample uses this structure:

```text
Natural author variants
Canonical Gherkin
Intent tuple sketch
Macro expansion sketch
Catalog notes
```

The Gherkin is the author-facing artifact. The JSON and macro sketches are not meant to be written by business users; they are included to stress-test the compiler and catalog design.


### 3.4 Human-language context fragments and inherited attributes

Version 0.4 changes the recommended DPS source style again. Instead of putting inherited values into `_scope.yml` or `_scope.ts`, the authoring tree should use readable context fragments that the Vite plugin compiles into typed context statements.

Recommended DPS example, with fragment file names still provisional:

```text
src/
  logged/
    _context.spec
    dps/
      _context.spec
      assignments/
        _context.spec
        campaigns/
          _context.spec
          time-recurring/
            _context.spec
            create.case
  public/
    _context.spec
    dps-help/
      faq.case
```

```text
# src/logged/_context.spec
All cases under this folder start as a logged-in user.
Use the staging environment unless a child folder says otherwise.
Use a DPS write persona.
Do not run these cases against production.
```

```text
# src/logged/dps/_context.spec
All cases in this folder are about DPS.
Use the web dashboard surface.
Every case assumes the user can access the DPS dashboard.
Build generated case IDs with the `dps` prefix.
```

```text
# src/logged/dps/assignments/_context.spec
All cases in this folder are about DPS assignments.
Every assignment case has an active Global Entity selected.
Assignment cases may use existing test components as fixtures.
Extend generated case IDs with `assignment`.
```

```text
# src/logged/dps/assignments/campaigns/_context.spec
All cases in this folder are about campaigns.
Use the Campaigns page as the default starting surface.
Campaign cases may create, edit, validate, or delete campaign assignments.
Extend generated case IDs with `campaign`.
```

```text
# src/logged/dps/assignments/campaigns/time-recurring/_context.spec
All cases in this folder are about time-recurring campaigns.
Use campaign override components when the case mentions delivery fee overrides.
Extend generated case IDs with `time-recurring`.
```

The local case file can then stay focused on behavior:

```text
# src/logged/dps/assignments/campaigns/time-recurring/create.case
Create a daily lunch campaign with override components.

Use the delivery fee override component "Smoke Campaign DF".
Target customer location "Lisbon".
Repeat the campaign daily from 12:00 to 14:00.
The campaign should be saved.
```

Resolved context:

```json
{
  "id": "dps.assignment.campaign.time-recurring.create",
  "domain": "dps",
  "area": "campaigns",
  "entity": "campaign",
  "environment": "staging",
  "authMode": "logged-in",
  "persona": "dps-write",
  "surface": "web-dashboard",
  "tier": "p1",
  "fixtures": [
    "context.active-geid",
    "components.campaign-overrides"
  ],
  "capabilities": [
    "campaign.create",
    "campaign.priority",
    "campaign.timeRecurrence"
  ],
  "source": {
    "path": "src/logged/dps/assignments/campaigns/time-recurring/create.case",
    "contextChain": [
      "src/logged/_context.spec",
      "src/logged/dps/_context.spec",
      "src/logged/dps/assignments/_context.spec",
      "src/logged/dps/assignments/campaigns/_context.spec",
      "src/logged/dps/assignments/campaigns/time-recurring/_context.spec"
    ]
  }
}
```

### 3.5 More idiomatic scenario metadata style

The original style is explicit but noisy:

```gherkin
@id.dps.assignment.campaign.time-recurring.create
@area.campaigns
@persona.dps-write
@env.staging
@tier.p1
@fixture.components.campaign-overrides
Scenario: Pricing operator creates a daily lunch campaign with override components
```

The preferred source style is shorter because the folder fragments carry the common context:

```text
Create a daily lunch campaign with override components.
```

The compiler may emit full runner tags for Cucumber, Playwright, filtering, and reporting:

```text
@dps @campaigns @write @staging @p1 @fixture.components.campaign-overrides @case.create
```

This split keeps authoring clean while preserving operational context. Parent folders provide defaults; child folders can add fixtures and capabilities; a local case can override selected inherited values only through schema-approved natural-language phrases.

Recommended merge behavior for DPS samples:

| Attribute | Behavior | DPS example |
|---|---|---|
| `domain` | Singleton inherited default | `dps` from `src/logged/dps/_context.spec` |
| `area` | Singleton, narrower child override | `campaigns` overrides broad `assignments` |
| `environment` | Singleton, audited override | `staging` inherited for write flows |
| `persona` | Singleton, audited override | `dps-write` inherited for creation flows |
| `authMode` | Singleton, audited override | `logged-in` under `src/logged`, `public` under `src/public` |
| `tier` | Singleton with local override | `p1`, locally changed to `p0` for core health checks |
| `fixtures` | Additive set | `context.active-geid` plus `components.campaign-overrides` |
| `capabilities` | Additive set | `campaign.create`, `campaign.priority`, `campaign.timeRecurrence` |
| `idPrefix` | Derived from fragments and path | `dps.assignment.campaign.time-recurring` |
| `id` | Derived | `idPrefix` plus local case name |

### 3.6 Vite plugin source-sugar examples

Version 0.4 treats both context fragments and case files as source material for a build-time compiler. A DPS author may write a short folder context and a short case file; the Vite plugin generates the Cucumber-facing `.feature` file and the Playwright-facing execution plan.

Example source-sugar case file:

```text
# src/logged/dps/assignments/campaigns/time-recurring/create.case
Create a daily lunch campaign with override components.

Use the delivery fee override component "Smoke Campaign DF".
Schedule the campaign from 2026-06-01 to 2026-06-30.
Repeat it daily from 12:00 to 14:00.
The campaign should be saved.
```

Generated canonical Gherkin:

```gherkin
@id.dps.assignment.campaign.time-recurring.create
@dps
@campaigns
@staging
@p1
@persona.dps-write
@fixture.context.active-geid
@fixture.components.campaign-overrides
Feature: Time recurring campaign assignments

  Scenario: Pricing operator creates a daily lunch campaign with override components
    Given I am signed in to DPS as a pricing operator
    And the active DPS context is selected
    And the delivery fee component "Smoke Campaign DF" exists
    When I create a campaign named "Smoke Lunch Campaign"
    And I schedule it from "2026-06-01" to "2026-06-30"
    And I repeat the campaign daily from "12:00" to "14:00"
    And I set the delivery fee override component to "Smoke Campaign DF"
    Then the campaign "Smoke Lunch Campaign" is saved
```

Generated execution-plan sketch:

```json
{
  "id": "dps.assignment.campaign.time-recurring.create",
  "source": "src/logged/dps/assignments/campaigns/time-recurring/create.case",
  "generatedFeature": ".generated/features/dps/assignments/campaigns/time-recurring/create.feature",
  "contextChain": [
    "src/logged/_context.spec",
    "src/logged/dps/_context.spec",
    "src/logged/dps/assignments/_context.spec",
    "src/logged/dps/assignments/campaigns/_context.spec",
    "src/logged/dps/assignments/campaigns/time-recurring/_context.spec"
  ],
  "macros": [
    "context.useDpsWriteUser",
    "context.selectGlobalEntity",
    "component.ensure.deliveryFee",
    "campaign.create.withTimeRecurrence"
  ]
}
```

The generated artifacts are what Cucumber-JS and Playwright consume. The source files remain the convenient authoring layer.

### 3.7 DPS folder structure as readable context

The DPS source tree can express major product contexts without repeating them in every case:

```text
src/logged/dps/access
src/logged/dps/components/delivery-fee
src/logged/dps/assignments/campaigns
src/logged/dps/assignments/experiments
src/logged/dps/validate/vendor
src/logged/dps/validate/dps-validator
src/public/dps-access-help
```

A few examples:

```text
# src/logged/dps/components/delivery-fee/_context.spec
All cases in this folder are about Delivery Fee components.
Use the Price Schemes area and the Components tab.
Delivery Fee cases may create test-safe components.
```

```text
# src/logged/dps/validate/dps-validator/_context.spec
All cases in this folder are about the DPS Validator.
Use a read-only DPS persona unless a case explicitly creates setup data in staging.
Validator cases should not mutate existing production configuration.
```

```text
# src/public/dps-access-help/_context.spec
All cases in this folder are public help or access-navigation checks.
Do not assume the user is logged in.
Do not create or edit DPS configuration.
```

This lets folder structure carry product meaning while still keeping the meaning explicit and previewable through fragments.


### 3.8 Explicit override fragments

Inherited context should be explicit when it changes. DPS cases can have many safety-sensitive defaults: logged-in versus public, staging versus production, write versus read, mutable versus read-only, and selected Global Entity. These should not be silently replaced by a child folder or local case.

Recommended explicit style:

```text
# src/logged/dps/validate/dps-validator/_context.spec
All cases in this folder are about the DPS Validator.
Use a DPS read persona instead of the inherited DPS write persona.
For this folder only, override the inherited write mode with read-only mode.
Validator cases should not mutate DPS configuration.
```

```text
# src/logged/dps/components/delivery-fee/validation/missing-name.case
Create a flat delivery fee component without a component name.

For this case only, keep the form intentionally invalid.
Do not save a real component.
The Base Component Name field should show validation.
```

The compiler should treat override phrases as auditable events in the generated execution plan:

```json
{
  "overrides": [
    {
      "field": "persona",
      "from": "dps-write",
      "to": "dps-read",
      "source": "src/logged/dps/validate/dps-validator/_context.spec",
      "reason": "explicit folder override"
    }
  ]
}
```

### 3.9 Concrete UI micro-stories

DPS samples should be concrete enough to describe actual UI effort. The manual itself is written as UI procedures: choose an area, open a tab, select a component, create a new record, fill fields, add intervals, save, view prompts, load vendors, or run the Validator. That pattern is ideal for behavioral UI testing.

A concrete UI micro-story should use user-facing labels:

```text
Open Price Schemes.
Choose Components.
Choose Delivery Fee.
Create a new component.
Fill "Base Component Name" with "Smoke Flat DF".
Check "Flat Delivery Fee".
Fill "Delivery Fee" with "2.50".
Save the component.
The component "Smoke Flat DF" should appear in the Delivery Fee table.
```

It should not use implementation language:

```text
Click the fourth button in the second toolbar.
Set `.MuiInputBase-input` to "Smoke Flat DF".
Wait 500 milliseconds.
Expect `.toast-success` to be visible.
```

The DPS sample library should therefore include both kinds of examples:

```text
higher-level workflows:
  create a flat Delivery Fee component
  create a campaign with time recurrence
  calculate pricing output in DPS Validator

micro-stories:
  required field validation appears
  saved notification appears
  table row appears after saving
  vendor row appears after filtering
  output fee section appears after validation
```

The compiler still emits semantic operations, not raw Playwright selectors.


## 4. Detailed scenario samples

### S-001 - Open DPS and select the active Global Entity

**Source basis:** DPS access and active context behavior, especially selecting country and GEID.

**Natural author variants**

- Open DPS in staging and use global entity `GV_PT`.
- Start as a pricing operator in `GV_PT`.
- Select `Portugal` and `GV_PT` before configuring prices.

Optional source-sugar form:

```text
case select-geid: Pricing operator selects the active DPS context

given signed in to the staging Ops Portal as a pricing operator
when open DPS dashboard
when select global entity GV_PT
then active DPS context is GV_PT
```

Generated canonical Gherkin:

```gherkin
@id.dps.context.select-geid
@area.access
@persona.dps-write
@env.staging
@tier.p0
Scenario: Pricing operator selects the active DPS context
  Given I am signed in to the staging Ops Portal as a pricing operator
  When I open the DPS dashboard
  And I select the global entity "GV_PT"
  Then the active DPS context is "GV_PT"
```

```json
{
  "scenarioId": "dps.context.select-geid",
  "intents": [
    {
      "phase": "Given",
      "verb": "authenticate",
      "persona": "dpsWrite",
      "environment": "staging"
    },
    {
      "phase": "When",
      "verb": "open",
      "entity": "dashboard",
      "app": "dps"
    },
    {
      "phase": "When",
      "verb": "select",
      "entity": "globalEntity",
      "value": "GV_PT"
    }
  ]
}
```

```text
context.open.dpsDashboard
  -> guards.requireAuthenticatedUser
  -> navigation.opsPortal.open
  -> navigation.dps.openDashboard

context.select.globalEntity
  -> ui.openGlobalEntityDropdown
  -> ui.chooseGlobalEntity("GV_PT")
  -> assertions.context.activeGlobalEntity("GV_PT")
```

**Catalog notes**

- This should become a reusable precondition macro for most DPS scenarios.
- Staging behavior may differ from production because staging uses the Global entity dropdown more broadly.
- The selected GEID should be stored in the scenario `World` or Playwright fixture context.

### S-002 - Create a flat Delivery Fee component

**Source basis:** The manual describes component creation through Price Schemes, Components, component type, and Create New Component. Flat Delivery Fee configuration includes a base component name, flat fee checkbox, fee value, and Save or Cancel.

**Natural author variants**

- Create a flat delivery fee named `Smoke Flat DF` with fee `1.99`.
- Add a flat DF component for `1.99`.
- Configure delivery fee as a flat amount.

Optional source-sugar form:

```text
case create-flat-delivery-fee: Pricing operator creates a flat delivery fee component

given signed in to DPS as a pricing operator
given active DPS context is GV_PT
when create flat delivery fee component Smoke Flat DF with fee 1.99
then delivery fee component Smoke Flat DF is saved
then component appears in delivery fee component list
```

Generated canonical Gherkin:

```gherkin
@id.dps.component.delivery-fee.flat.create
@area.price-schemes
@persona.dps-write
@env.staging
@tier.p1
@fixture.unique-component-name
Scenario: Pricing operator creates a flat delivery fee component
  Given I am signed in to DPS as a pricing operator
  And the active DPS context is "GV_PT"
  When I create a flat delivery fee component named "Smoke Flat DF" with fee "1.99"
  Then the delivery fee component "Smoke Flat DF" is saved
  And the component appears in the delivery fee component list
```

```json
{
  "verb": "create",
  "entity": "component",
  "componentType": "deliveryFee",
  "mode": "flat",
  "name": "Smoke Flat DF",
  "values": {
    "fee": 1.99
  }
}
```

```text
component.create.deliveryFee.flat
  -> guards.requireWriteAccess
  -> context.ensureActiveGlobalEntity
  -> navigation.priceSchemes.components.open
  -> navigation.components.selectType("deliveryFee")
  -> ui.openCreateComponent
  -> form.fillBaseComponentName
  -> form.checkFlatDeliveryFee
  -> form.fillDeliveryFee
  -> record.save
  -> assertions.component.visibleInList
```

**Catalog notes**

- `DF`, `delivery fee`, and `delivery charge` can be synonyms, but the canonical component type should be `deliveryFee`.
- This is a good first macro candidate because the UI path and form shape are simple.

### S-003 - Create a distance-based Delivery Fee component with intervals

**Source basis:** Distance Based Delivery Fee supports distance or time metric, thresholds, Add More Intervals, Remove, Save, and Cancel.

**Natural author variants**

- Create a distance based delivery fee with two drive distance intervals.
- Configure DBDF using kilometers.
- Add more intervals to a delivery fee component.

```gherkin
@id.dps.component.delivery-fee.distance-based.create
@area.price-schemes
@persona.dps-write
@env.staging
@tier.p1
Scenario: Pricing operator creates a distance based delivery fee component
  Given I am signed in to DPS as a pricing operator
  And the active DPS context is "GV_PT"
  When I create a distance based delivery fee component named "Smoke DBDF"
  And I use drive distance in kilometers
  And I set delivery fee intervals:
    | fromKm | toKm | fee  |
    | 0      | 2    | 0.99 |
    | 2      | 5    | 1.99 |
  Then the delivery fee component "Smoke DBDF" is saved
```

```json
{
  "verb": "create",
  "entity": "component",
  "componentType": "deliveryFee",
  "mode": "distanceBased",
  "metric": "driveDistanceKm",
  "intervals": [
    { "fromKm": 0, "toKm": 2, "fee": 0.99 },
    { "fromKm": 2, "toKm": 5, "fee": 1.99 }
  ]
}
```

```text
component.create.deliveryFee.distanceBased
  -> guards.requireWriteAccess
  -> navigation.priceSchemes.components.deliveryFee
  -> ui.openCreateComponent
  -> form.fillBaseComponentName
  -> form.selectMetric("driveDistanceKm")
  -> intervals.fillRows("deliveryFeeIntervals")
  -> record.save
  -> assertions.component.saved
```

**Catalog notes**

- Data tables are a good fit for interval-heavy workflows.
- The compiler should validate increasing ranges before execution.
- The UI macro should know how many rows exist and when to click `Add More Intervals`.

### S-004 - Create a flat Minimum Order Value component

**Source basis:** Minimum Order Value supports flat MOV, distance-based MOV, fleet delay MOV, small basket fee, and distance-based small basket fee. Flat MOV requires a base component name, minimum order value, and Save or Cancel.

**Natural author variants**

- Create a flat minimum order value component.
- Add a flat MOV of `10.00`.
- Set MOV to `10.00` for the component.

```gherkin
@id.dps.component.mov.flat.create
@area.price-schemes
@persona.dps-write
@env.staging
@tier.p1
Scenario: Pricing operator creates a flat minimum order value component
  Given I am signed in to DPS as a pricing operator
  And the active DPS context is "GV_PT"
  When I create a flat minimum order value component named "Smoke Flat MOV" with value "10.00"
  Then the minimum order value component "Smoke Flat MOV" is saved
```

```json
{
  "verb": "create",
  "entity": "component",
  "componentType": "minimumOrderValue",
  "mode": "flat",
  "name": "Smoke Flat MOV",
  "values": {
    "minimumOrderValue": 10.0
  }
}
```

```text
component.create.minimumOrderValue.flat
  -> guards.requireWriteAccess
  -> navigation.priceSchemes.components.minimumOrderValue
  -> ui.openCreateComponent
  -> form.fillBaseComponentName
  -> form.selectMovType("flat")
  -> form.fillMinimumOrderValue
  -> record.save
  -> assertions.component.saved
```

**Catalog notes**

- `MOV` should be a canonical synonym for `minimum order value`.
- This sample stresses abbreviation handling in the lexical layer.

### S-005 - Create a percentage Service Fee component with caps

**Source basis:** Service Fee can be configured as absolute or percentage of basket value. Percentage Service Fee supports minimum and maximum values.

**Natural author variants**

- Create a percentage service fee with min and max caps.
- Configure service fee as `5%` of basket value, min `0.50`, max `3.00`.
- Add a capped SF component.

```gherkin
@id.dps.component.service-fee.percentage.create
@area.price-schemes
@persona.dps-write
@env.staging
@tier.p1
Scenario: Pricing operator creates a capped percentage service fee component
  Given I am signed in to DPS as a pricing operator
  And the active DPS context is "GV_PT"
  When I create a percentage service fee component named "Smoke SF Percent"
  And I set the service fee percentage to "5"
  And I set the minimum service fee to "0.50"
  And I set the maximum service fee to "3.00"
  Then the service fee component "Smoke SF Percent" is saved
```

```json
{
  "verb": "create",
  "entity": "component",
  "componentType": "serviceFee",
  "mode": "percentage",
  "name": "Smoke SF Percent",
  "values": {
    "percentage": 5,
    "minimum": 0.5,
    "maximum": 3.0
  }
}
```

```text
component.create.serviceFee.percentage
  -> guards.requireWriteAccess
  -> navigation.priceSchemes.components.serviceFee
  -> ui.openCreateComponent
  -> form.fillBaseComponentName
  -> form.selectType("percentage")
  -> form.fillPercentageValue
  -> form.fillOptionalCap("minimum")
  -> form.fillOptionalCap("maximum")
  -> record.save
  -> assertions.component.saved
```

**Catalog notes**

- The word `capped` should imply min/max fields only when caps are actually supplied.
- The compiler should reject `percentage service fee with caps` if no cap values are provided.

### S-006 - Create a Basket Value based Delivery Deal

**Source basis:** Basket Value components allow a surcharge or discount on Delivery Fee depending on Basket Value. The form supports ranges, values, Add More Values, Remove, Save, and Cancel.

**Natural author variants**

- Create a basket value delivery deal with two basket ranges.
- Add a basket value discount for large baskets.
- Configure BVD thresholds.

```gherkin
@id.dps.component.basket-value.create
@area.price-schemes
@persona.dps-write
@env.staging
@tier.p1
Scenario: Pricing operator creates a basket value delivery deal
  Given I am signed in to DPS as a pricing operator
  And the active DPS context is "GV_PT"
  When I create a basket value delivery deal named "Smoke BVD"
  And I set basket value ranges:
    | fromBasket | toBasket | deliveryFeeAdjustment |
    | 20.00      | 40.00    | -1.00                 |
    | 40.00      | 80.00    | -2.00                 |
  Then the basket value component "Smoke BVD" is saved
```

```json
{
  "verb": "create",
  "entity": "component",
  "componentType": "basketValue",
  "mode": "deliveryDeal",
  "name": "Smoke BVD",
  "ranges": [
    { "fromBasket": 20, "toBasket": 40, "deliveryFeeAdjustment": -1 },
    { "fromBasket": 40, "toBasket": 80, "deliveryFeeAdjustment": -2 }
  ]
}
```

```text
component.create.basketValue.deliveryDeal
  -> guards.requireWriteAccess
  -> navigation.priceSchemes.components.basketValue
  -> ui.openCreateComponent
  -> form.fillBaseComponentName
  -> ranges.fillRows("basketValueRanges")
  -> record.save
  -> assertions.component.saved
```

**Catalog notes**

- Negative adjustment values should be normalized as discounts.
- Positive adjustment values should be normalized as surcharges.
- This sample stresses numeric parsing and table-to-form expansion.

### S-007 - Create an Automatic Assignment for a vendor group

**Source basis:** Automatic Assignment associates vendors with one or more pricing schemes, can use conditions like vertical type, location, and time, and sits low in the assignment hierarchy. Configuration includes assignment name, optional priority/target metrics, filters, selected components, conditions, and Save Assignment.

**Natural author variants**

- Assign these components to restaurants in zone `123`.
- Create an ASA for a chain using the flat delivery fee and MOV components.
- Create an automatic assignment for selected vendors.

```gherkin
@id.dps.assignment.asa.create
@area.assignments
@persona.dps-write
@env.staging
@tier.p1
@fixture.components.delivery-fee-and-mov
Scenario: Pricing operator creates an automatic assignment for restaurants in a zone
  Given I am signed in to DPS as a pricing operator
  And the active DPS context is "GV_PT"
  And the delivery fee component "Smoke Flat DF" exists
  And the minimum order value component "Smoke Flat MOV" exists
  When I create an automatic assignment named "Smoke ASA Restaurants"
  And I target vendors with filters:
    | filter       | operator | value       |
    | Vertical Type| include  | restaurants |
    | Zone IDs     | include  | 123         |
  And I assign the delivery fee component "Smoke Flat DF"
  And I assign the minimum order value component "Smoke Flat MOV"
  Then the automatic assignment "Smoke ASA Restaurants" is saved
```

```json
{
  "verb": "create",
  "entity": "assignment",
  "assignmentType": "asa",
  "name": "Smoke ASA Restaurants",
  "targeting": {
    "vendorFilters": [
      { "filter": "verticalType", "operator": "include", "value": "restaurants" },
      { "filter": "zoneIds", "operator": "include", "value": "123" }
    ]
  },
  "components": [
    { "componentType": "deliveryFee", "name": "Smoke Flat DF" },
    { "componentType": "minimumOrderValue", "name": "Smoke Flat MOV" }
  ]
}
```

```text
assignment.create.asa
  -> guards.requireWriteAccess
  -> fixtures.ensureComponentsExist
  -> navigation.assignments.automaticAssignments
  -> ui.openCreateAssignment
  -> form.fillAssignmentName
  -> vendorFilters.fill
  -> componentPicker.selectComponents
  -> record.saveAssignment
  -> assertions.assignment.saved
```

**Catalog notes**

- `ASA` and `automatic assignment` should resolve to the same assignment type.
- Vendor filters are a reusable nested entity and should not be hand-coded per scenario.
- This is a strong example of composable mapping: `create` + `automatic assignment` + `vendor filters` + `components`.

### S-008 - Create a campaign with time recurrence and override components

**Source basis:** Campaign setup supports conditions such as customer location and time recurrence. Campaigns can set Delivery Fee, Minimum Order Value, and Basket Value Fee components as override components for the campaign duration.

**Natural author variants**

- Create a lunch campaign that overrides delivery fee between noon and 2 PM.
- Set a campaign override for delivery fee and MOV.
- Add a campaign with daily recurrence.

**Source path with inherited context fragments:** `src/logged/dps/assignments/campaigns/time-recurring/create.case`

**Inherited context summary**

```yaml
idPrefix: dps.assignment.campaign.time-recurring
area: campaigns
persona: dps-write
env: staging
tier: p1
fixtures:
  - context.active-geid
  - components.campaign-overrides
```

```gherkin
@case.create
Scenario: Pricing operator creates a daily lunch campaign with override components
  Given I am signed in to DPS as a pricing operator
  And the active DPS context is "GV_PT"
  And the delivery fee component "Smoke Campaign DF" exists
  When I create a campaign named "Smoke Lunch Campaign"
  And I target customer location "Lisbon"
  And I repeat the campaign daily from "12:00" to "14:00"
  And I set the delivery fee override component to "Smoke Campaign DF"
  Then the campaign "Smoke Lunch Campaign" is saved
```

Compiled scenario ID: `dps.assignment.campaign.time-recurring.create`

```json
{
  "verb": "create",
  "entity": "assignment",
  "assignmentType": "campaign",
  "name": "Smoke Lunch Campaign",
  "conditions": [
    { "type": "customerLocation", "value": "Lisbon" },
    { "type": "timeRecurrence", "mode": "daily", "start": "12:00", "end": "14:00" }
  ],
  "overrideComponents": [
    { "componentType": "deliveryFee", "name": "Smoke Campaign DF" }
  ]
}
```

```text
campaign.create.withTimeRecurrence
  -> guards.requireWriteAccess
  -> fixtures.ensureCampaignComponentsExist
  -> navigation.campaigns.open
  -> ui.openCreateCampaign
  -> form.fillCampaignName
  -> conditions.customerLocation.select
  -> conditions.timeRecurrence.repeatDaily
  -> componentOverrides.select
  -> record.saveCampaign
  -> assertions.campaign.saved
```

**Catalog notes**

- This sample demonstrates nested composition: campaign creation contains conditions and component overrides.
- The compiler should prevent campaign-specific fields from being applied to ASA or subscription macros unless intentionally supported.

### S-009 - Create a standard experiment with target groups and variants

**Source basis:** Experiments support A/B/n tests to evaluate price schemes, target groups, participant share, variants, and priority. The manual recommends target groups from most granular to least granular.

**Natural author variants**

- Create a standard experiment with control and one variant.
- Test two delivery fee configurations for restaurant vendors.
- Add target groups from most specific to least specific.

```gherkin
@id.dps.experiment.standard.create
@area.experiments
@persona.dps-write
@env.staging
@tier.p1
@fixture.components.experiment-variants
Scenario: Pricing operator creates a standard experiment with one target group
  Given I am signed in to DPS as a pricing operator
  And the active DPS context is "GV_PT"
  When I create a standard experiment named "Smoke DBDF Test"
  And I define the hypothesis "Lower delivery fee improves conversion"
  And I set the experiment objective to "conversion"
  And I add a target group named "Restaurant vendors in zone 123"
  And I target vendors with filters:
    | filter       | operator | value       |
    | Vertical Type| include  | restaurants |
    | Zone IDs     | include  | 123         |
  And I configure "2" experiment variations with participant share "20"
  Then the experiment "Smoke DBDF Test" is saved as inactive
```

```json
{
  "verb": "create",
  "entity": "assignment",
  "assignmentType": "standardExperiment",
  "name": "Smoke DBDF Test",
  "hypothesis": "Lower delivery fee improves conversion",
  "objective": "conversion",
  "targetGroups": [
    {
      "name": "Restaurant vendors in zone 123",
      "vendorFilters": [
        { "filter": "verticalType", "operator": "include", "value": "restaurants" },
        { "filter": "zoneIds", "operator": "include", "value": "123" }
      ]
    }
  ],
  "variants": {
    "numberOfVariations": 2,
    "participantShare": 20
  }
}
```

```text
experiment.create.standard
  -> guards.requireWriteAccess
  -> navigation.experiments.standard
  -> ui.openCreateExperiment
  -> form.fillExperimentName
  -> form.fillHypothesis
  -> form.selectObjective
  -> targetGroups.add
  -> vendorFilters.fill
  -> variants.configure
  -> record.saveExperiment
  -> assertions.experiment.savedInactive
```

**Catalog notes**

- This should default to saved inactive unless the user explicitly says `activate`.
- `Target Group` should be modeled as a nested entity under experiment.
- The priority warning should become a linter rule: most granular target groups first.

### S-010 - Upload HungerStation basket-value co-funding CSV

**Source basis:** Basket-value co-funding for HungerStation currently requires loading a CSV into DPS from the HS co-funding menu in the Validate tab. The CSV has required fields and does not allow overlapping date ranges for the same campaign or subscription with the same vendor or chain.

**Natural author variants**

- Upload the HS basket-value co-funding CSV.
- Load co-funding rows for campaign `404`.
- Reject overlapping co-funding ranges.

```gherkin
@id.dps.cofunding.hs-basket-value.upload
@area.validate
@persona.dps-write
@env.staging
@tier.p1
@fixture.hs-campaign-configured
Scenario: Pricing operator uploads a HungerStation basket-value co-funding CSV
  Given I am signed in to DPS as a pricing operator
  And the active DPS context is "HS_SA"
  And campaign "404" exists
  When I upload the HungerStation basket-value co-funding CSV "hs-cofunding-valid.csv"
  Then the CSV upload is accepted
  And the co-funding rows are available for validation
```

```json
{
  "verb": "upload",
  "entity": "coFundingCsv",
  "brand": "HungerStation",
  "coFundingType": "basketValue",
  "file": "hs-cofunding-valid.csv",
  "requires": ["campaignOrSubscriptionOrExperimentExists"]
}
```

```text
coFunding.upload.hungerStationBasketValueCsv
  -> guards.requireWriteAccess
  -> guards.requireGlobalEntity("HS_SA")
  -> fixtures.ensureTargetAssignmentExists
  -> navigation.validate.coFunding
  -> file.chooseCsv
  -> file.uploadCsv
  -> assertions.upload.accepted
```

**Catalog notes**

- This is file-driven and should probably live in a separate high-control suite.
- CSV validation can run before Playwright touches the browser.
- The compiler can reject rows with overlapping date ranges if it owns the CSV pre-validation step.

### S-011 - Validate vendors by filter

**Source basis:** The Validate tab has a Vendors format that displays a vendor's configuration details. Users can add filters, set reference values, remove filters, and load vendors.

**Natural author variants**

- Load vendors in zone `123`.
- Validate vendors by vertical type and chain ID.
- Show vendor configuration details for matching vendors.

```gherkin
@id.dps.validate.vendors.by-filter
@area.validate
@persona.dps-read
@env.production-readonly
@tier.p0
Scenario: Pricing reader loads vendors using validation filters
  Given I am signed in to DPS as a pricing reader
  And the active DPS context is "GV_PT"
  When I validate vendors with filters:
    | filter       | operator | value       |
    | Vertical Type| include  | restaurants |
    | Zone IDs     | include  | 123         |
  Then the vendors list is loaded
  And each result shows pricing configuration details
```

```json
{
  "verb": "validate",
  "entity": "vendors",
  "mode": "byFilter",
  "filters": [
    { "filter": "verticalType", "operator": "include", "value": "restaurants" },
    { "filter": "zoneIds", "operator": "include", "value": "123" }
  ],
  "readOnly": true
}
```

```text
validate.vendors.loadByFilter
  -> guards.requireReadAccess
  -> navigation.validate.vendors
  -> filters.addAndFill
  -> ui.clickLoadVendors
  -> assertions.vendorResults.loaded
  -> assertions.vendorResults.showConfigurationDetails
```

**Catalog notes**

- This is a strong candidate for a production-safe health probe if it avoids modifying data.
- The assertion should avoid fixed row counts unless test data is stable.

### S-012 - Calculate pricing output in the DPS Validator

**Source basis:** DPS Validator uses customer details and order details such as longitude/latitude, timestamp, user ID, customer ID, subscriber status, vendor, basket value, delivery type, scheduled delivery time, and conditions. The output shows fees applied to an order and their corresponding assignments.

**Natural author variants**

- Validate pricing for an unsubscribed customer and vendor `10040`.
- Calculate the fees for a COD order.
- Check that delivery fee, service fee, and MOV come from the expected ASA.

```gherkin
@id.dps.validator.pricing.unsubscribed-cod
@area.validate
@persona.dps-read
@env.production-readonly
@tier.p0
Scenario: Pricing reader validates pricing output for an unsubscribed COD customer
  Given I am signed in to DPS as a pricing reader
  And the active DPS context is "GV_PT"
  When I calculate DPS pricing with customer details:
    | latitude | longitude | subscriber |
    | 38.7223  | -9.1393   | false      |
  And I calculate DPS pricing with order details:
    | vendor | basketValue | deliveryType      | paymentMethod |
    | 10040  | 25.00       | PLATFORM_DELIVERY | COD           |
  Then the validator output includes "Delivery Fee"
  And the validator output includes "Service Fee"
  And the validator output includes "Minimum Order Value"
  And the output shows the assignment source for each fee
```

```json
{
  "verb": "validate",
  "entity": "pricingOutput",
  "tool": "dpsValidator",
  "customer": {
    "latitude": 38.7223,
    "longitude": -9.1393,
    "subscriber": false
  },
  "order": {
    "vendor": "10040",
    "basketValue": 25.0,
    "deliveryType": "PLATFORM_DELIVERY",
    "paymentMethod": "COD"
  }
}
```

```text
validator.calculate.customerPricing
  -> guards.requireReadAccess
  -> navigation.validate.validator
  -> form.fillCustomerDetails
  -> form.fillOrderDetails
  -> validator.run
  -> assertions.validator.feeVisible("Delivery Fee")
  -> assertions.validator.feeVisible("Service Fee")
  -> assertions.validator.feeVisible("Minimum Order Value")
  -> assertions.validator.assignmentSourceVisible
```

**Catalog notes**

- This is one of the best health-check candidates because it validates business output without creating records.
- For stable automation, expected assignment IDs should come from fixtures or a controlled read-only environment.
- Coordinates should be represented as named fixtures later, such as `fixture.customerLocation.lisbonCenter`.


### S-013 - Required component name validation appears

**Source basis:** Delivery Fee component creation requires a meaningful Base Component Name before saving a component. The manual also shows the Delivery Fee creation form and the Save action for both distance-based and flat delivery fee setups.

**Natural author variants**

- Show validation when the delivery fee component name is missing.
- Do not allow saving a flat delivery fee without a component name.
- Keep the form open when required fields are empty.

**Source-sugar case**

```text
# src/logged/dps/components/delivery-fee/validation/missing-name.case
Create a flat delivery fee component without a component name.

For this case only, keep the form intentionally invalid.
Open Price Schemes.
Choose Components.
Choose Delivery Fee.
Create a new component.
Check "Flat Delivery Fee".
Fill "Delivery Fee" with "2.50".
Save the component.
The "Base Component Name" field should show validation.
The create component form should stay open.
```

```gherkin
@case.validation.missing-name
Scenario: Pricing operator sees validation when a delivery fee component name is missing
  Given I am signed in to DPS as a pricing operator
  And the active DPS context is selected
  When I open the Price Schemes area
  And I choose the Components tab
  And I choose the Delivery Fee component type
  And I create a new component
  And I check the "Flat Delivery Fee" option
  And I fill the "Delivery Fee" field with "2.50"
  And I save the component
  Then the "Base Component Name" field shows validation
  And the create component form remains open
```

```json
{
  "verb": "validate",
  "entity": "componentForm",
  "componentType": "deliveryFee",
  "mode": "flat",
  "invalidBecause": ["missingBaseComponentName"],
  "expectedFeedback": [
    { "type": "fieldValidation", "field": "Base Component Name" },
    { "type": "dialogStillOpen", "dialog": "Create Delivery Fee Component" }
  ]
}
```

```text
component.validate.deliveryFee.missingName
  -> guards.requireWriteAccess
  -> navigation.priceSchemes.components.deliveryFee
  -> ui.openCreateComponent
  -> form.check("Flat Delivery Fee")
  -> form.fill("Delivery Fee", "2.50")
  -> form.submit
  -> assertions.fieldValidation.visible("Base Component Name")
  -> assertions.dialog.visible("Create Delivery Fee Component")
```

**Catalog notes**

- This is a micro-story, not a full creation workflow.
- The scenario intentionally avoids checking database persistence because nothing should be saved.
- The exact validation text can be cataloged later; the first assertion can be field-level rather than text-exact.

### S-014 - Saved component appears in the Delivery Fee table

**Source basis:** The manual describes creating a component by selecting Price Schemes, Components, a component type, and Create New Component. It also shows flat Delivery Fee setup using Base Component Name, Flat Delivery Fee, Delivery Fee, and Save. DPS comments may be prompted after saving a configuration.

**Natural author variants**

- Create a flat delivery fee and see it in the table.
- Save a Delivery Fee component and add a comment when prompted.
- Ensure the created component appears in the Delivery Fee listing.

```gherkin
@case.create.flat-delivery-fee
Scenario: Pricing operator creates a flat delivery fee and sees it in the table
  Given I am signed in to DPS as a pricing operator
  And the active DPS context is selected
  When I open the Price Schemes area
  And I choose the Components tab
  And I choose the Delivery Fee component type
  And I create a new component
  And I fill the "Base Component Name" field with "Smoke Flat DF"
  And I check the "Flat Delivery Fee" option
  And I fill the "Delivery Fee" field with "2.50"
  And I save the component
  And I add the comment "Smoke test flat delivery fee" when prompted
  Then the component "Smoke Flat DF" appears in the Delivery Fee table
  And the component row shows available actions
```

```json
{
  "verb": "create",
  "entity": "component",
  "componentType": "deliveryFee",
  "mode": "flat",
  "name": "Smoke Flat DF",
  "fields": {
    "Delivery Fee": "2.50"
  },
  "postconditions": [
    { "type": "tableRowVisible", "table": "Delivery Fee", "text": "Smoke Flat DF" },
    { "type": "rowActionsVisible" }
  ]
}
```

```text
component.create.deliveryFee.flat
  -> guards.requireWriteAccess
  -> navigation.priceSchemes.components.deliveryFee
  -> ui.openCreateComponent
  -> form.fill("Base Component Name", "Smoke Flat DF")
  -> form.check("Flat Delivery Fee")
  -> form.fill("Delivery Fee", "2.50")
  -> record.saveComponent
  -> comments.addWhenPrompted
  -> table.assertRowVisible("Delivery Fee", "Smoke Flat DF")
  -> table.assertRowActionsVisible("Smoke Flat DF")
```

**Catalog notes**

- This is a good example of the new philosophy: the test is concrete, but still user-facing.
- It avoids implementation details such as CSS selectors, modal internals, or network routes.
- The cleanup routine should remove or expire the created component after the run.

### S-015 - Vendor filter result row appears and details can be opened

**Source basis:** The Validate tab has a Vendors mode. Users can add filters, load vendors, see vendor details, and use the three vertical points to display assignment, scheme, and component details.

**Natural author variants**

- Filter vendors by vertical type and see matching rows.
- Open vendor details from the result table.
- Show assignment and component details for a filtered vendor.

```gherkin
@case.validate.vendor-row-visible
Scenario: Pricing reader filters vendors and opens a vendor details row
  Given I am signed in to DPS as a pricing reader
  And the active DPS context is selected
  When I open the Validate area
  And I choose the Vendors tab
  And I add the filter "Vertical Type" with value "restaurants"
  And I load vendors
  Then the vendors table shows at least one row
  When I open the actions menu for the first vendor row
  Then I can view assignment, scheme, and component details for that vendor
```

```json
{
  "verb": "validate",
  "entity": "vendorsTable",
  "filters": [
    { "field": "Vertical Type", "operator": "include", "value": "restaurants" }
  ],
  "postconditions": [
    { "type": "tableHasRows", "table": "vendors" },
    { "type": "rowDetailsMenuAvailable", "details": ["assignment", "scheme", "component"] }
  ]
}
```

```text
validate.vendors.filterAndOpenDetails
  -> guards.requireReadAccess
  -> navigation.validate.vendors
  -> filters.add("Vertical Type", "restaurants")
  -> ui.click("Load Vendors")
  -> table.assertHasRows("vendors")
  -> table.openRowActions(firstResult)
  -> assertions.menuItem.visible("Assignments")
  -> assertions.menuItem.visible("Scheme")
  -> assertions.menuItem.visible("Components")
```

**Catalog notes**

- Avoid asserting exact row counts unless the fixture controls the vendor dataset.
- This is a strong production-read-only candidate if rate limits and data exposure are approved.

### S-016 - DPS Validator output sections appear after calculation

**Source basis:** The DPS Validator lets users enter customer details and order details, then shows fee details and assignments for a calculated order. The manual lists inputs such as longitude/latitude, subscriber status, vendor, basket value, delivery type, schedule time, and conditions. The output includes Delivery Fee, Service Fee, Minimum Order Value, assignment sources, and a JSON attachment.

**Natural author variants**

- Fill the Validator and see fee details.
- Calculate pricing for an unsubscribed customer.
- Confirm assignment sources appear in Validator output.

```gherkin
@case.validator.output-visible
Scenario: Pricing reader sees fee details after running DPS Validator
  Given I am signed in to DPS as a pricing reader
  And the active DPS context is selected
  When I open the Validate area
  And I choose the Validator tab
  And I fill customer latitude with "38.7223"
  And I fill customer longitude with "-9.1393"
  And I leave subscriber unchecked
  And I select vendor "10040"
  And I fill basket value with "25.00"
  And I calculate the validator result
  Then the validator output shows "Delivery Fee"
  And the validator output shows "Service Fee"
  And the validator output shows "Minimum Order Value"
  And each visible fee shows an assignment source
```

```json
{
  "verb": "validate",
  "entity": "validatorOutput",
  "customer": {
    "latitude": "38.7223",
    "longitude": "-9.1393",
    "subscriber": false
  },
  "order": {
    "vendor": "10040",
    "basketValue": "25.00"
  },
  "postconditions": [
    { "type": "outputSectionVisible", "name": "Delivery Fee" },
    { "type": "outputSectionVisible", "name": "Service Fee" },
    { "type": "outputSectionVisible", "name": "Minimum Order Value" },
    { "type": "assignmentSourceVisibleForEachFee" }
  ]
}
```

```text
validator.calculate.customerPricing.visibleOutput
  -> guards.requireReadAccess
  -> navigation.validate.validator
  -> form.fillCustomerLocation
  -> form.setSubscriber(false)
  -> form.selectVendor("10040")
  -> form.fillBasketValue("25.00")
  -> validator.calculate
  -> assertions.validator.outputSectionVisible("Delivery Fee")
  -> assertions.validator.outputSectionVisible("Service Fee")
  -> assertions.validator.outputSectionVisible("Minimum Order Value")
  -> assertions.validator.assignmentSourcesVisible
```

**Catalog notes**

- This is a good example of a UI-level health check that still validates business output.
- The case should eventually use stable named fixtures instead of literal coordinates and vendor IDs.
- The JSON attachment can be captured by the runner for diagnostics, but the business-authored spec should assert user-visible output first.

## 5. Compact scenario backlog

These are not expanded yet. They are useful candidates for future detailed scenario cards.

| ID | Natural-language scenario seed | Canonical intent sketch | Source basis |
|---|---|---|---|
| B-001 | Request production DPS access with `GLOBAL` and an entity namespace. | `access.request.production` | Production access request and namespace rules. |
| B-002 | Reject production access when namespace `ALL` is selected. | `access.guard.rejectAllNamespace` | Production request warns not to select `ALL`. |
| B-003 | Request staging access using only `GLOBAL`. | `access.request.stagingGlobal` | Staging access requires `GLOBAL`; other namespaces do not give staging access. |
| B-004 | Create a fleet delay MOV with fleet delay intervals. | `component.create.minimumOrderValue.fleetDelay` | Fleet Delay MOV configuration. |
| B-005 | Create an absolute fleet delay fee using drive time thresholds. | `component.create.fleetDelayFee.absolute` | Fleet Delay Fee absolute type. |
| B-006 | Create a priority fee with minimum and maximum values. | `component.create.priorityFee.percentage` | Priority Fee component. |
| B-007 | Create a saver fee with minimum and maximum values. | `component.create.saverFee.percentage` | Saver Fee component. |
| B-008 | Create a component override for Service Fee for selected vendors. | `assignment.create.componentOverride.serviceFee` | Component Override section. |
| B-009 | Reorder campaign priority by dragging a campaign. | `assignment.priority.reorder.campaign` | Campaign priority section. |
| B-010 | Create a subscription rule and adjust subscription priority. | `assignment.create.subscription` | Subscription rule and priority. |
| B-011 | Create a campaign with customer attribute conditions and include null values. | `campaign.create.withCustomerAttributes` | Customer Attribute Condition and Campaign conditions. |
| B-012 | Import an ASA as an experiment target group. | `experiment.import.asaAsTargetGroup` | Experiment import ASA as target groups. |
| B-013 | Import an ASA for a price elasticity test and configure rounding logic. | `experiment.import.asaPriceElasticity` | Price elasticity import flow. |
| B-014 | Prevent activation of an experiment with overlapping zones. | `experiment.guard.rejectOverlappingZones` | Concurrent experiment overlap behavior. |
| B-015 | Add or update a comment on an assignment and find it through search. | `comments.updateAndSearch.assignment` | DPS comments pages. |
| B-016 | Show validation when a component threshold interval is incomplete. | `component.validation.incompleteInterval` | Component interval forms. |
| B-017 | Remove a filter and verify vendor rows reload. | `validate.vendors.removeFilter` | Validate Vendors filter behavior. |
| B-018 | Delete a test-created component and verify its row disappears. | `component.delete.rowDisappears` | Component listing actions, requires cleanup-safe fixture. |

## Appendix A. Scenario concern register

| ID | Concern | Status | Notes |
|---|---|---|---|
| SC-001 | Some sample names and IDs are placeholders and need approved staging fixtures. | Open | Replace with real fixture-safe records before execution. |
| SC-002 | Production-readonly health probes must be reviewed for data exposure and rate limits. | Open | Validation flows are candidates but not yet approved. |
| SC-003 | The manual uses many UI labels that may differ by brand, locale, or deployment. | Open | Selector catalog should prefer roles and accessible names but may need brand overrides. |
| SC-004 | Scenarios that create records need cleanup, TTL naming, or isolated staging namespaces. | Open | Add cleanup macros before making these continuous tests. |
| SC-005 | CSV upload flows require file pre-validation outside the browser. | Open | Avoid wasting browser time on invalid files. |
| SC-006 | Per-scenario dotted metadata tags are too noisy for authors. | Integrated | Version 0.2 introduces inherited scope metadata and shorter local `@case.*` tags. |
| SC-007 | DPS samples should show generated Gherkin from source sugar. | Integrated | Version 0.3 adds source-sugar examples and generated artifact sketches. |
| SC-008 | DPS inherited context should use human-language fragments, not YAML or TypeScript. | Integrated | Version 0.4 replaces `_scope.yml` examples with human-language context-fragment examples and updates source-to-generated sketches. |
| SC-009 | Inherited context overrides should be explicit. | Integrated | Version 0.5 adds explicit override fragment examples. |
| SC-010 | DPS samples should include concrete UI micro-stories. | Integrated | Version 0.5 adds form validation, table row, details menu, and Validator output examples. |


### SC-007: DPS samples should show generated Gherkin from source sugar

- **Status:** Integrated.
- **Concern:** The core solution is a Vite plugin that generates Cucumber/Gherkin/Playwright boilerplate from a human-friendly source API. DPS examples should show this source-to-generated relationship, not only canonical Gherkin.
- **Integrated response:** Added Section 3.6 and source-sugar examples for early scenarios. Future samples should include source sugar when the syntax is mature enough to be useful.



### SC-008: DPS inherited context should use human-language fragments, not YAML or TypeScript

- **Status:** Integrated.
- **Concern:** Folder inheritance should be authored as human-language fragments. A fragment placed in a DPS folder should affect nested cases unless a child folder or local case explicitly overrides it. This should make folders such as `src/logged/...` and `src/public/...` meaningful without requiring repetitive tags or machine-oriented scope files.
- **Integrated response:** Updated Sections 3.4 through 3.7. Replaced `_scope.yml` examples with `_context.spec` fragments, updated generated plan examples, and aligned this companion document with primary strategy v0.8.


### SC-009: DPS inherited context overrides should be explicit

- **Status:** Integrated.
- **Concern:** DPS folder fragments should require explicit override wording when changing sensitive inherited values such as persona, environment, authentication, write/read mode, and safety.
- **Integrated response:** Added Section 3.8 and updated examples to show `instead of` and `For this case only` phrasing.

### SC-010: DPS samples should include concrete UI micro-stories

- **Status:** Integrated.
- **Concern:** The samples should not be only high-level domain stories. They should also describe actual UI interaction: form fields, validation, notifications, tables, row details, and Validator outputs.
- **Integrated response:** Added Section 3.9 and samples S-013 through S-016.

## Appendix B. Open questions

1. Which DPS environment can safely host record-creating smoke tests?
2. Which GEIDs have stable seed vendors, zones, chains, and customer locations?
3. Should component creation samples assert only UI persistence, or also downstream pricing effects through DPS Validator?
4. Should every created record include an automatic cleanup comment, TTL prefix, or test-run ID?
5. Which labels are stable enough for Playwright role locators, and where are `data-testid` hooks required?
6. Are campaign, subscription, and experiment flows safe to run continuously, or should they be nightly-only?
7. Should `approve` exist in the DPS DSL at all, or should DPS use verbs like `activate`, `save`, `assign`, `override`, and `validate`?
8. Which manual workflows are deprecated or not suitable for automated samples?
9. Which metadata fields should be impossible to remove once inherited, such as production safety or destructive side effects?
10. What is the allowed DPS micro-step vocabulary for fields, buttons, tabs, tables, notifications, validation messages, and dialogs?
11. Which assertions should be considered user-visible product behavior versus implementation detail?

## Appendix C. Change log

| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-05-27 | Created secondary living document from DPS User Manual analysis. Added taxonomy, mapping conventions, 12 detailed scenario samples, compact backlog, concern register, and source page map. |
| 0.2 | 2026-05-27 | Added inherited metadata scopes, reduced noisy per-scenario tags, updated the campaign time-recurring sample to use local `@case.create`, and aligned this document with primary strategy v0.6. |
| 0.3 | 2026-05-27 | Adopted the primary strategy v0.7 Vite plugin compiler model and added source-sugar-to-generated-Gherkin examples. |
| 0.4 | 2026-05-27 | Adopted the primary strategy v0.8 context-fragment refinement. Replaced YAML-style scope examples with human-language folder fragments and updated generated plan sketches. |
| 0.5 | 2026-05-27 | Adopted primary strategy v0.9. Added explicit override examples and concrete UI micro-story scenarios for required-field validation, saved row visibility, vendor table details, and DPS Validator output. |


### Version 0.3 - 2026-05-27

Adopted the primary strategy v0.7 implementation direction. Added Vite plugin source-sugar examples, generated canonical Gherkin examples, and execution-plan sketches to show how DPS-authored cases can compile into Cucumber/Playwright artifacts. Version 0.4 then adopted the primary strategy v0.8 refinement that inherited folder context is authored as readable fragments rather than YAML or TypeScript scope files. Version 0.5 adopts the primary strategy v0.9 refinement: explicit override language and concrete behavioral UI micro-stories.


## Appendix D. Source page map

This map records the manual areas used to derive the v0.1 examples. It is intentionally page-based so future readers can verify the samples against the PDF.

| Manual area | Pages used | Scenario coverage |
|---|---:|---|
| Introduction and DPS concept | 4 | General domain framing. |
| Production and staging access | 6-14 | Context selection and access guard samples. |
| Pricing setup workflow and assignment hierarchy | 17-19 | Component-before-assignment model and hierarchy assumptions. |
| DPS comments | 21-22 | Comment update/search backlog sample and saved-comment prompt assertions. |
| Co-funding and HS basket-value co-funding | 28-33 | CSV upload sample. |
| Customer attribute conditions and vendor filters | 34-36 | Campaign and vendor targeting samples. |
| Components and Create New Component | 39-40 | Shared component creation macro and table-row micro-story. |
| Delivery Fee | 42-44 | Flat and distance-based DF samples. |
| Minimum Order Value | 46-53 | Flat MOV and future MOV backlog samples. |
| Fleet Delay Fee | 55-59 | Fleet delay fee backlog sample. |
| Basket Value | 61-63 | Basket value delivery deal sample. |
| Service Fee | 65-67 | Percentage service fee sample. |
| Priority Fee and Saver Fee | 68-73 | Backlog samples. |
| Automatic Assignment | 90-96 | ASA creation sample. |
| Component Overrides | 99-101 | Component override backlog sample. |
| Subscriptions | 120-123 | Subscription backlog sample. |
| Campaigns | 134-142 | Campaign creation sample. |
| Experiments | 147-160 | Standard experiment sample. |
| ASA import for experiments | 152-155 | Experiment import backlog samples. |
| Subscriber and incentive experiments | 168-184 | Future experiment samples. |
| Concurrent experiments and overlapping zones | 213-214 | Overlap guard backlog sample. |
| Validate and Vendors | 218-219 | Vendor validation sample. |
| DPS Validator input/output | 223-224 | Pricing validator sample. |
