# DPS Gherkin enhancement language map v0.1

This document maps the vocabulary needed to turn the stakeholder-facing DPS source specs into generated Gherkin/Cucumber/Playwright artifacts.

It is based on:

- `DPS User Manual (1).pdf`
- `dps-human-written-spec-samples-v0.2`
- primary strategy baseline: `ui-test-pipeline-living-strategy-v0.9`

The core conclusion is that the enhancement should be implemented **outside Gherkin**, inside the Vite plugin compiler. Human-written source files stay friendly and concrete; the compiler emits standard Gherkin, Cucumber step bindings, macro expansion plans, and Playwright execution routines.

## Corpus snapshot

The generated stakeholder sample corpus contains:

- 118 human-written case files
- 10 context or vocabulary files
- 1239 extracted source statements
- 59 unique first tokens before normalization

The repeated first tokens collapse into a much smaller semantic action set. For example, `click`, `press`, `save`, `request`, and `continue` become persistence/action verbs; `choose`, `select`, and `pick` become selection verbs; `tick`, `check`, `activate`, and `toggle` become state-control verbs.

## Interaction distribution from the sample corpus

| Interaction family | Generated phase | Approx. matching statements | Example |
| --- | --- | --- | --- |
| Context setup | Given/context | 234 | For this case only, use the external access-request wizard instead of the DPS Dashboard. |
| Navigation and page/section selection | When/navigation | 288 | Open the Service Desk application access request form. |
| Form field entry | When/form | 58 | Fill the reason field. |
| Set/select values and options | When/form | 167 | Select either read or write permission. |
| Toggle/check/activate | When/control-state | 21 | Toggle All Day on for full-day configuration, or off for time-of-day adjustments. |
| Add/remove dynamic rows or blocks | When/collection | 32 | Add each entity namespace of interest with "+ Namespace". |
| Search/filter/load lists | When/table-filter | 17 | Search for "Dynamic Pricing Service (logistics-dynamic-pricing)". |
| Import/upload/download files | When/file | 6 | Import an Automatic Assignment as experiment target groups. |
| Priority ordering / drag-and-drop | When/ordering | 11 | Drag priorities into the desired order. |
| Save/cancel/submit/continue | When/persistence | 91 | Request production access for the DPS Dashboard through the access request wizard. |
| Assertions and visible results | Then/assertion | 236 | The DPS dashboard, selected portal page, or selected entity state is visible. |

## Recommended language model

The authoring language should have six layers:

1. **Context fragments**: inherited human-language setup and safety statements.
2. **Goal line**: one short description of the user story.
3. **Concrete UI steps**: visible actions such as opening tabs, choosing options, filling fields, checking boxes, saving, and filtering tables.
4. **Assertions**: visible confirmations, table rows, dialogs, forms, and validator output sections.
5. **Domain intent tuple**: compiler-resolved `{verb, entity, target, modifiers, context}`.
6. **Macro expansion**: deterministic plans that emit Gherkin and call Playwright leaf routines.

## Semantic verb inventory

| Canonical verb | Accepted aliases | Parameters | Example source phrases | Compiler intent |
| --- | --- | --- | --- | --- |
| open | open, go to, navigate to, start from | surface | Open "Price Schemes".<br>Open "Validate". | ui.navigation.open(surface) |
| choose | choose, select, pick | option, optional target | Choose "Delivery Fee".<br>Select the Global Entity ID from the top-right dropdown menu. | ui.selection.choose(option, target?) |
| fill | fill, input, enter, write | field, value | Fill "Base Component Name" with a unique value like "Sample flat Delivery Fee". | ui.form.fill(field, value) |
| set | set, define, configure | target, value or structure | Set Start Date and End Date.<br>Set Fleet Delay thresholds. | ui.form.set(target, value) |
| toggle | toggle, activate, deactivate, enable, turn on, turn off | control, state | Toggle All Day on.<br>Activate Experiment ON. | ui.control.toggle(control, state) |
| check | check, tick, untick, uncheck | checkbox, state | Check the Flat Delivery Fee box. | ui.control.check(checkbox, state) |
| add | add, add more, create another | item, collection | Add More Intervals if needed.<br>Add Target Group if needed. | ui.collection.add(item, collection?) |
| remove | remove, drop, delete | item | Remove a filter if needed. | ui.collection.remove(item) |
| save | save, submit, request access, continue to review | record or flow step | Save the component configuration.<br>Request access when the information is correct. | ui.persistence.submit(action) |
| assert-visible | appears, is visible, should appear, should be visible, contains | visible target | The created or updated record appears in the relevant DPS listing table. | ui.assert.visible(target) |
| filter | filter, search, load vendors, add filter, edit filter | filter type, filter value | Add Filter to filter vendor based on a selected condition. | ui.table.filter(table, filterType, value) |
| import-upload | import, upload, download template, choose CSV file | file action, file type | Upload a basket-value co-funding CSV from the Validate tab. | ui.file.transfer(action, file) |
| reorder | reorder, drag, move priority | items, target order | Drag priorities into the desired order. | ui.ordering.reorder(list, order) |

## Domain taxonomies

### Context taxonomy

```json
{
  "persona": [
    "logged-in DPS user",
    "DPS read user",
    "DPS write user",
    "Ops Portal user",
    "external access requester"
  ],
  "environment": [
    "staging",
    "production"
  ],
  "session_state": [
    "logged",
    "public",
    "external"
  ],
  "scope": [
    "Global Entity ID",
    "country",
    "namespace",
    "brand",
    "region"
  ],
  "safety": [
    "non-production",
    "read-only",
    "write-enabled",
    "external-flow",
    "non-runtime-candidate"
  ],
  "override_phrases": [
    "For this case only",
    "For this folder only",
    "override",
    "instead of",
    "unless this case explicitly says otherwise"
  ]
}
```

### Product areas

```text
access, entity-selection, comments, price-schemes, components, assignments, automatic-assignments, component-overrides, subscriptions, campaigns, experiments, validate, vendors, validator, co-funding, optimizations
```

### Component types

```text
Delivery Fee, Minimum Order Value, Fleet Delay Fee, Basket Value, Service Fee, Priority Fee, Saver Fee, Bad Weather Surcharge, Long Distance Fee, Payment Method Fee, Logistics Fee, Cash on Delivery
```

### Assignment and experiment types

```text
Automatic Scheme Assignment, Automatic Assignment, Component Override, Subscription, Campaign, Meal For One, Standard Experiment, Incentive Experiment, Subscriber Experiment, Switchback Test, Multi-Armed Bandit, Partial Experiment, Concurrent Experiment, Country Fallback, HVA Assignment, HVA Experiment
```

### Condition and filter types

```text
High Value Action, Customer Location, Time Recurrence, Customer Attribute, Zones, Parent Verticals, Vendor Group Filters, AB Test, Activation Date, Chain ID, Chain name, Customer Types, Delivery Types, Key Account, Marketing Tag, Name, Tags, Vendor IDs, Vertical Type, Zone IDs, Zone Names
```

### Validation entities

```text
Vendors tab, Validator tab, vendor filter, assignment details, scheme details, component details, customer details, subscription details, order details, validator calculation output, Delivery Fee output, Service Fee output, Minimum Order Value output, Payment Method Fee override output
```

### UI surfaces

```text
tab, sub-tab, page, card, form, dialog, drawer, modal, dropdown, combobox, search box, text field, textarea, checkbox, radio, toggle, button, link, table, table row, table cell, three-dot menu, tooltip, priority editor, CSV uploader, validator result area
```

### Data types

```text
short text, unique text, long comment, currency amount, percentage, integer, decimal, date, date range, time, timestamp, duration, boolean, enum value, ID, Global Entity ID, namespace, vendor code, vendor ID, chain ID, zone ID, latitude, longitude, CSV file, JSON output, priority rank, range/threshold interval
```

## Parameter types for generated Cucumber Expressions

| Parameter type | Recognized values or shape | Compiler/runtime use |
| --- | --- | --- |
| persona | dps-read\|dps-write\|ops-portal-user\|external-access-requester | auth/session setup |
| environment | staging\|production | base URL and safety guard |
| section | Price Schemes\|Campaigns\|Automatic Assignments\|Experiments\|Validate\|... | navigation |
| componentType | Delivery Fee\|Minimum Order Value\|Fleet Delay Fee\|Basket Value\|Service Fee\|Priority Fee\|Saver Fee\|Bad Weather Surcharge\|Long Distance Fee\|Payment Method Fee\|Logistics Fee\|Cash on Delivery | component-specific macro resolution |
| assignmentType | Automatic Scheme Assignment\|Automatic Assignment\|Component Override\|Subscription\|Campaign\|Meal For One\|Standard Experiment\|Incentive Experiment\|Subscriber Experiment\|Switchback Test\|Multi-Armed Bandit\|Partial Experiment\|Concurrent Experiment\|Country Fallback\|HVA Assignment\|HVA Experiment | assignment macro resolution |
| experimentType | Standard Experiment\|Incentive Experiment\|Subscriber Experiment\|Switchback Test\|Multi-Armed Bandit\|Partial Experiment\|Concurrent Experiment | experiment macros |
| fieldLabel | user-visible field label | locator by label / associated control |
| controlLabel | user-visible button/toggle/checkbox label | role-based locator |
| money | decimal amount with currency semantics | field formatter and assertions |
| percentage | number with percent semantics | field formatter and assertions |
| dateRange | start date + end date | date picker or text input macro |
| timeRange | start time + end time | time controls |
| thresholdInterval | min/max/fee rows | repeatable rows |
| recordRef | unique value or previously created object | table and detail assertions |
| filterType | High Value Action\|Customer Location\|Time Recurrence\|Customer Attribute\|Zones\|Parent Verticals\|Vendor Group Filters\|AB Test\|Activation Date\|Chain ID\|Chain name\|Customer Types\|Delivery Types\|Key Account\|Marketing Tag\|Name\|Tags\|Vendor IDs\|Vertical Type\|Zone IDs\|Zone Names | filter builder |
| fileRef | generated or attached CSV file | Playwright file upload |
| visibilityTarget | notification\|dialog\|form\|table row\|validator output section | assertion |

## Canonical Gherkin step templates

The compiler should generate a small number of canonical Gherkin steps. The human source should not need to contain these exact forms.

```gherkin
Given I am signed in as a {persona}
Given I am using the {environment} environment
Given the active Global Entity is {geid}
Given this case overrides {contextProperty} with {contextValue}
When I open the {section} section
When I choose {option} from {surface}
When I start creating a {componentType} component
When I start creating a {assignmentType}
When I fill the {fieldLabel} field with {value}
When I set {controlLabel} to {state}
When I add a {collectionItem} to {collection}
When I remove {collectionItem} from {collection}
When I configure {conditionType} with {conditionValues}
When I upload the {fileRef} file through {surface}
When I save the {recordType} configuration
When I save the comment prompt with {comment}
Then I should see a {notificationType} confirmation
Then the {tableName} table should contain {recordRef}
Then the {tableName} table should not contain {recordRef}
Then the {outputArea} should show {outputSection}
```

## Macro families

| Macro family | Purpose | Generated Gherkin direction |
| --- | --- | --- |
| context.logged-dps | Resolve auth state, environment, Global Entity, and permissions. | Given I am signed in as a {persona}; And I am using {environment}; And a Global Entity is selected |
| open.dps.area | Navigate to one DPS tab/sub-tab, waiting for the stable UI landmark. | When I open the {section} section |
| component.create.base | Open Price Schemes > Components > component type > create new component. | When I start creating a {componentType} component |
| component.configure.<type> | Specialized form macros for Delivery Fee, MOV, Fleet Delay, etc. | When I configure the {componentType} component with ... |
| assignment.create.base | Open assignment area and create assignment/rule/override. | When I start creating a {assignmentType} |
| condition.configure | Build HVA, location, time recurrence, customer attributes, vendor filters. | When I configure {conditionType} with ... |
| priority.reorder | Open priority editor, drag or otherwise reorder rows, save, assert row order. | When I reorder {assignmentType} priorities |
| save.with-comment | Save record; handle optional comment prompt; assert save notification. | When I save the {recordType} with comment {comment} |
| table.row.assert | Assert created/updated/deleted row state by record reference. | Then the {table} table should contain {recordRef} |
| validate.vendors.filter | Add/edit filters, load vendors, inspect assignments/schemes/components. | When I filter Vendors by {filterType} |
| validator.calculate | Fill customer/order/subscription inputs, calculate, assert output sections. | When I calculate DPS Validator output |
| file.csv.upload | Generate/download/choose/upload CSV fixtures and assert result. | When I upload a {fileRef} CSV |

## Recommended compiler pipeline

```text
filesystem traversal
  -> inherited human-language context fragments
  -> case source parser
  -> lexical normalization and alias resolution
  -> typed intent tuple
  -> domain capability lookup
  -> macro expansion
  -> generated canonical Gherkin
  -> generated Cucumber bindings / support modules
  -> Playwright execution-plan manifest
  -> runtime traces, screenshots, diagnostics, dashboard events
```

## Example: source sugar to Gherkin and execution plan

Human source:

```text
Create a flat Delivery Fee component.

Open "Price Schemes".
Open "Components".
Choose "Delivery Fee".
Fill "Base Component Name" with a unique value like "Sample flat Delivery Fee".
Check the Flat Delivery Fee box.
Fill "Delivery Fee" with "2.50".
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.
The created or updated record appears in the relevant DPS listing table.
```

Generated canonical Gherkin target:

```gherkin
Feature: Create a flat Delivery Fee component

  Background:
    Given I am signed in as a DPS write user
    And I am using the staging environment
    And an active Global Entity is selected

  Scenario: Create a flat Delivery Fee component
    When I open the "Price Schemes" section
    And I open the "Components" section
    And I start creating a "Delivery Fee" component
    And I fill the "Base Component Name" field with a unique value named "Sample flat Delivery Fee"
    And I check the "Flat Delivery Fee" checkbox
    And I fill the "Delivery Fee" field with "2.50"
    And I save the component configuration
    And I save the comment prompt with a short reason for the change
    Then I should see a save confirmation
    And the "Delivery Fee" table should contain the created component
```

Generated execution-plan shape:

```json
{
  "context": ["auth.dpsWrite", "env.staging", "geid.active"],
  "intent": "component.deliveryFee.create.flat",
  "plan": [
    "open.dps.area:priceSchemes",
    "open.dps.subArea:components",
    "component.create.start:DeliveryFee",
    "field.fill:BaseComponentName:unique",
    "control.check:FlatDeliveryFee:true",
    "field.fill:DeliveryFee:2.50",
    "record.save:component",
    "comment.save:shortReason",
    "assert.notification:save",
    "assert.tableContains:DeliveryFee:createdComponent"
  ]
}
```


## Estimated implementation size

| Layer | Estimated size | Why |
| --- | ---: | --- |
| Canonical generated Gherkin step templates | 20-30 | Enough for context, navigation, form entry, controls, collection rows, save/comment, tables, validation output. |
| Custom parameter types | 15-20 | Component type, assignment type, experiment type, field label, control label, filter type, date/time/range/money/percentage/file/record references. |
| Macro families for MVP | 12-18 | Covers component creation, assignments, save-with-comment, priority editors, vendor filters, validator, CSV upload. |
| Mature DPS macro families | ~25 | Needed once all experiment variants, co-funding, import ASA, partial experiments, and concurrent experiment edge cases are first-class. |
| Domain enum/catalog entries | 80-120 | Product areas, components, assignments, conditions, filters, visible field/control labels, tabs, table names. |
| Playwright leaf routines | 50-80 | Reusable locator/action/assertion primitives if the UI is accessible and consistent. More if controls are inconsistent. |

## Coverage estimate

| Phase | Expected coverage of the current sample corpus | What is included |
| --- | ---: | --- |
| MVP grammar | 60-70% | Inherited context, navigation, simple form fields, toggles, save, notifications, table assertions. |
| Macro-backed DPS grammar | 80-90% | Component flows, assignment flows, campaigns, subscriptions, experiments, priority ordering, vendor filters. |
| Specialized DPS grammar | 90-95% | CSV upload/download, DPS Validator input/output, import ASA, price elasticity, partial/concurrent experiments. |
| Manual review bucket | 5-10% | Ambiguous source phrases, external access-request flows, conceptual/manual-only slides, product caveats. |

## Practical recommendation

The first implementation should not try to make every human sentence valid. It should accept a deliberately small set of sentence shapes:

```text
Start from <context>.
Use <environment/scope> unless this case explicitly says otherwise.
For this case only, override <context property> with <value>.
Open "<visible section>".
Choose "<visible option>".
Fill "<visible field>" with <typed value>.
Set <visible control> to <typed value>.
Check/Uncheck <visible checkbox>.
Add/Remove <repeatable item>.
Save <record type>.
The <visible target> should appear.
The <table> table should contain <record reference>.
The <output area> should show <section/value>.
```

Then the Vite plugin can progressively add synonyms and higher-level source sugar without changing the generated Gherkin contract.

## Open decisions

1. Decide whether source files should be `.case.md`, `.case`, or another custom extension.
2. Decide whether generated `.feature` files should be persisted to disk or kept as virtual modules during dev preview.
3. Decide the first official list of allowed aliases for each semantic verb.
4. Decide which DPS fields become globally recognized field labels versus flow-specific labels.
5. Decide how strict the compiler should be when a statement is grammatical but the `{verb, entity}` capability is not supported.
6. Decide whether table assertions should prefer natural record references, explicit names, or compiler-generated fixture aliases.

## Appendix A: top visible labels from the sample corpus

```text
Experiments: 35
Price Schemes: 22
Components: 22
Automatic Assignments: 19
Base Component Name: 16
Component Overrides: 11
Incentive Experiments: 11
Subscriber Experiments: 11
Campaigns: 10
Standard Experiments: 9
Subscriptions: 9
Minimum Order Value: 7
Validate: 6
Edit Priority: 4
Experiment Name: 3
Experiment Hypothesis: 3
an Experiment Objective: 3
Zones for the experiment: 3
Delivery Fee: 3
Fleet Delay: 3
Percentage for the type: 3
Logistics Fee: 3
Service Fee: 3
Validator: 3
Vendors: 3
Dynamic Pricing Service (logistics-dynamic-pricing): 2
Import As: 2
AB Test: 2
Import after selecting an ASA: 2
Drive Distance (Kilometers): 2
```

## Appendix B: top first tokens before normalization

```text
open: 163
the: 118
start: 115
use: 115
choose: 85
a: 81
save: 72
when: 58
fill: 54
configure: 48
set: 43
select: 39
create: 35
add: 29
(optional): 26
press: 17
optionally: 13
if: 11
review: 8
confirm: 8
```