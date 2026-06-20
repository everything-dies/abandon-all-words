from pathlib import Path
import csv, json, textwrap, re, collections, zipfile, os, shutil
from datetime import date

out_dir = Path('/mnt/data')
root = Path('/mnt/data/dps-human-written-spec-samples-v0.2/src')
case_files = list(root.rglob('*.case.md')) if root.exists() else []
source_lines=[]
for p in case_files:
    text=p.read_text(encoding='utf-8')
    if '## Human-written source spec sample' in text:
        rest=text.split('## Human-written source spec sample',1)[1].split('## Compiler interpretation notes',1)[0]
        for line in rest.splitlines():
            s=line.strip()
            if s and not s.startswith('#') and not s.startswith('---'):
                source_lines.append(s)
ignore={'the','a','an','this','when','if','for','to','it','all','candidate','source','runtime','start','use'}
verb_counts=collections.Counter()
for s in source_lines:
    m=re.match(r'([A-Za-z]+)',s)
    if m:
        w=m.group(1).lower()
        if w not in ignore:
            verb_counts[w]+=1

# Curated canonical catalog, based on sample corpus and manual workflows.
verbs = [
    ('open', 'navigate.open', 'open, go to, access, enter, find', 'Move to a page, tab, section, menu, app card, drawer, or detail view.'),
    ('choose', 'option.choose', 'choose, pick, select option', 'Choose a visible option from a known group.'),
    ('select', 'control.select', 'select, set from dropdown, choose from dropdown', 'Select a value from a dropdown, combo box, listbox, or tab set.'),
    ('press', 'control.press', 'press, click, tap, hit', 'Activate a visible button, link, menu item, or icon by accessible label.'),
    ('fill', 'field.fill', 'fill, enter, input, write, type', 'Enter text, numbers, dates, IDs, or amounts into a labeled field.'),
    ('set', 'field.set', 'set, configure, define', 'Assign a value to a named field or setting; resolver chooses fill/select/toggle.'),
    ('check', 'control.check', 'check, tick, mark', 'Turn a checkbox or checkable option on.'),
    ('uncheck', 'control.uncheck', 'uncheck, untick, clear', 'Turn a checkbox or checkable option off.'),
    ('toggle', 'control.toggle', 'toggle, turn on, turn off, enable, disable, activate, deactivate', 'Change a switch/toggle state.'),
    ('add', 'collection.add', 'add, add more, add another, create another', 'Create a repeated row, interval, condition, parameter, filter, target group, or priority.'),
    ('remove', 'collection.remove', 'remove, delete, drop', 'Remove a repeated row, filter, condition, or interval.'),
    ('create', 'entity.create', 'create, create new, request new', 'Start or complete creation of a domain entity.'),
    ('configure', 'entity.configure', 'configure, parameterize, setup, set up', 'Configure a multi-field domain entity or form section.'),
    ('save', 'record.save', 'save, submit, request access, upload, load vendors', 'Persist or submit a record; often followed by confirmation/comment prompt.'),
    ('cancel', 'record.cancel', 'cancel, discard, drop', 'Abort a form or change before persistence.'),
    ('search', 'data.search', 'search, look for, find', 'Use a search field or global search surface.'),
    ('filter', 'data.filter', 'filter, add filter, apply filter', 'Apply criteria to a table/list and refresh results.'),
    ('load', 'data.load', 'load, refresh, retrieve', 'Load server-backed table or result data after filters are set.'),
    ('drag', 'priority.drag', 'drag, reorder, move above, move below', 'Change ordering/priority by drag-and-drop or equivalent controls.'),
    ('import', 'file.import', 'import, import as', 'Import values or structure from an existing DPS record.'),
    ('download', 'file.download', 'download, export', 'Download a generated file or template.'),
    ('upload', 'file.upload', 'upload, choose file, load csv', 'Upload a local file through a visible file input.'),
    ('review', 'state.review', 'review, inspect, open details', 'Inspect read-only details, hierarchy, output, JSON, or calculated results.'),
    ('confirm', 'assert.confirm', 'confirm, verify, ensure, should', 'Assert a visible user-facing outcome.'),
]

interaction_rows = [
    ('context', 'inherit context', 'All descendant cases start with a logged-in user.', 'ContextStatement(auth.loggedIn)', 'Given I am using the inherited DPS context'),
    ('context', 'explicit override', 'For this case only, use the external access-request wizard instead of the DPS Dashboard.', 'ContextOverride(surface.externalAccessRequest)', 'Given this case overrides the inherited context with "external access-request wizard"'),
    ('navigation', 'open surface', 'Open "Price Schemes".', 'UiAction(open, surface.priceSchemes)', 'When I open the "Price Schemes" surface'),
    ('navigation', 'open tab', 'Open "Components".', 'UiAction(open, tab.components)', 'When I open the "Components" tab'),
    ('navigation', 'choose domain option', 'Choose "Delivery Fee".', 'UiAction(choose, componentType.deliveryFee)', 'When I choose the "Delivery Fee" component type'),
    ('entity', 'create entity', 'Create a new component.', 'DomainAction(create, component)', 'When I create a new component'),
    ('form', 'fill field', 'Fill "Base Component Name" with a unique value like "Sample flat Delivery Fee".', 'UiAction(fill, field.baseComponentName, UniqueString)', 'When I fill the "Base Component Name" field with a unique value like "Sample flat Delivery Fee"'),
    ('form', 'set numeric field', 'Fill "Delivery Fee" with a valid amount like "2.50".', 'UiAction(fill, field.deliveryFee, MoneyAmount)', 'When I fill the "Delivery Fee" field with "2.50"'),
    ('form', 'select dropdown value', 'Select Drive Distance (Kilometers).', 'UiAction(select, metric.driveDistance)', 'When I select "Drive Distance (Kilometers)"'),
    ('form', 'check checkbox', 'Check the Flat Delivery Fee box.', 'UiAction(check, checkbox.flatDeliveryFee)', 'When I check the "Flat Delivery Fee" checkbox'),
    ('form', 'toggle switch', 'Toggle Unequal Variant Split according to need.', 'UiAction(toggle, toggle.unequalVariantSplit)', 'When I turn on "Unequal Variant Split"'),
    ('repeating', 'add interval', 'Add More Intervals if another threshold is needed.', 'UiAction(add, collection.interval)', 'When I add another interval'),
    ('repeating', 'remove interval', 'Remove an interval when the story covers deleting an unwanted threshold.', 'UiAction(remove, collection.interval)', 'When I remove the unwanted interval'),
    ('assignment', 'add vendor filter', 'Add Filter to select vendors.', 'DomainAction(add, vendorFilter)', 'When I add a vendor filter'),
    ('assignment', 'add condition parameter', 'Add Parameter for HVA, Customer Location, or Time Recurrence.', 'DomainAction(add, conditionParameter)', 'When I add a "Time Recurrence" parameter'),
    ('priority', 'drag priority', 'Drag priorities into the desired order.', 'UiAction(drag, priorityRow)', 'When I drag the priority row to the desired rank'),
    ('persistence', 'save form', 'Save the component configuration.', 'DomainAction(save, componentConfiguration)', 'When I save the component configuration'),
    ('persistence', 'save prompt', 'Save the comment prompt.', 'UiAction(press, button.save)', 'When I save the comment prompt'),
    ('assertion', 'confirmation appears', 'A save confirmation or comment prompt appears when the record is saved.', 'UiAssert(visible, notification.saveConfirmation | dialog.commentPrompt)', 'Then a save confirmation or comment prompt should appear'),
    ('assertion', 'row appears', 'The created or updated record appears in the relevant DPS listing table.', 'UiAssert(tableContains, table.currentListing, createdRecordName)', 'Then the relevant DPS listing table should contain the created record'),
    ('assertion', 'details visible', 'The expected tab, page, drawer, dialog, form, or editor is visible.', 'UiAssert(visible, resolvedSurface)', 'Then the expected DPS surface should be visible'),
    ('validation', 'field validation', 'The required field validation should be displayed.', 'UiAssert(validationVisible, field)', 'Then the "Base Component Name" field should show a validation message'),
    ('validate', 'load vendors', 'Load Vendors once filters are parameterized.', 'DomainAction(load, vendors)', 'When I load vendors'),
    ('validate', 'open details', 'Press an Assignment Name to display the vendor assignment.', 'UiAction(press, tableLink.assignmentName)', 'When I open the assignment details from the vendor row'),
    ('validator', 'fill validator inputs', 'Fill customer, subscription, and order details in DPS Validator.', 'Macro(validator.fillInputs)', 'When I fill the DPS Validator inputs'),
    ('validator', 'inspect output', 'Inspect fee details, assignment origins, IDs, and JSON after validator calculation.', 'UiAssert(visible, validator.outputSections)', 'Then the DPS Validator output sections should be visible'),
    ('file', 'download template', 'Download the template CSV.', 'FileAction(download, csvTemplate)', 'When I download the CSV template'),
    ('file', 'upload csv', 'Upload the CSV file when the file is complete.', 'FileAction(upload, csv)', 'When I upload the completed CSV file'),
]

# Domain taxonomies
surfaces = ['Ops Portal','DPS Dashboard','Price Schemes','Components','Automatic Assignments','Component Overrides','Subscriptions','Campaigns','Experiments','Validate','Vendors','Validator','Optimizations']
component_types = ['Delivery Fee','Minimum Order Value','Fleet Delay Fee','Basket Value','Service Fee','Priority Fee','Saver Fee','Bad Weather Surcharge','Long Distance Fee','Payment Method Fee','Logistics Fee']
assignment_types = ['Automatic Assignment / ASA','Component Override','Subscription Rule','Campaign','Standard Experiment','Incentive Experiment','Subscriber Experiment','Switchback Test','Multi-Armed Bandit','Partial Experiment','Concurrent Experiment']
condition_types = ['Vendor Group Filter','Customer Location','Time Recurrence','High Value Action / HVA','Customer Attributes','Co-Funding','Parent Vertical','Traffic Split','Target Group','Priority']
filter_types = ['AB Test','Activation Date','Chain ID','Chain Name','Customer Types','Delivery Types','Key Account','Marketing Tag','Name','Tags','Vendor IDs','Vertical Type','Zone IDs','Zone Names']
assertion_types = ['surface visible','form/editor visible','dialog/prompt visible','notification visible','field validation visible','table row appears','table row disappears','details panel visible','tooltip visible','download/upload result visible','validator output visible','JSON/details visible']

coverage_table = [
    ('1. Generic UI action grammar', 'open/choose/select/press/fill/set/check/toggle/add/remove/save', 'Low to medium', 'About 60-70% of source lines in the sample corpus'),
    ('2. Generic assertions', 'visible/prompt/notification/table row/details/validation', 'Medium', 'Raises usable coverage to about 75-80%'),
    ('3. DPS domain catalog', 'surfaces, components, assignment types, conditions, filters, value types', 'Medium', 'Raises reliable interpretation to about 85%'),
    ('4. Domain macros', 'create flat Delivery Fee, configure ASA, configure campaign, fill validator inputs', 'Medium to high', 'Raises authoring friendliness and reuse to about 90-95%'),
    ('5. Advanced/special flows', 'CSV upload, experiment import, priority drag, validator output JSON, external access request', 'High', 'Covers the remaining long-tail and one-off flows'),
]

md = f"""# DPS human-spec vocabulary and Gherkin enhancement map v0.1

Baseline documents:

- Primary strategy baseline: `ui-test-pipeline-living-strategy-v0.9`
- Stakeholder sample baseline: `dps-human-written-spec-samples-v0.2` / latest package
- Source business manual: `DPS User Manual (1).pdf`

This document maps the human-written DPS spec samples into a controlled vocabulary for the Vite-plugin compiler. The goal is to estimate how much of the future authoring experience can be achieved through a Gherkin-compatible enhancement layer: human-language source files in, generated canonical Gherkin/Cucumber/Playwright artifacts out.

## Executive conclusion

The DPS sample corpus strongly supports a **small controlled language** rather than broad natural-language understanding. Most useful stories can be described with a compact set of canonical verbs, domain taxonomies, typed UI interactions, and assertion templates.

The key architectural interpretation is:

```text
human-written source spec
  -> inherited human-language context fragments
  -> parser + lightweight NLP candidate extraction
  -> controlled vocabulary resolution
  -> domain macro expansion
  -> generated canonical Gherkin
  -> generated Cucumber step bindings
  -> generated Playwright execution plan
```

Gherkin does not need to be extended at runtime. The Vite plugin can treat the human-friendly syntax as source sugar and emit standard Gherkin plus support code.

## Corpus signal

From the stakeholder sample package generated from the DPS manual:

| Measurement | Value |
|---|---:|
| Human-written case files inspected | {len(case_files)} |
| Human-source lines inspected | {len(source_lines)} |
| High-frequency author verbs observed | {len([v for v,c in verb_counts.items() if c >= 2])} |
| Recommended canonical action verbs | {len(verbs)} |
| Recommended interaction templates | {len(interaction_rows)} |

The top observed author verbs were:

| Observed verb | Count |
|---|---:|
"""
for verb,count in verb_counts.most_common(25):
    md += f"| `{verb}` | {count} |\n"
md += """

These counts are not intended as a formal linguistic study. They are a practical design signal: the source language is repetitive enough to compile with deterministic rules.

## Manual evidence anchors

The manual repeatedly describes the same UI primitives. Examples include opening DPS from Ops Portal and selecting a Global Entity, creating components from `Price Schemes > Components`, filling and saving component forms, configuring assignments with filters and conditions, saving comments, validating vendors, and using the DPS Validator.

| Manual area | Source pages | Compiler implication |
|---|---|---|
| Staging dashboard and entity selection | Pages 13-14 | Context fragments need environment, auth, and Global Entity concepts. |
| DPS comments | Pages 21-22 | `save` can expand into save + comment prompt + comment assertion. |
| Vendor group filters | Page 36 | Filter grammar needs typed filter names and values. |
| Components overview and creation | Pages 39-44 | Component stories can share one create-component macro plus component-specific sub-macros. |
| ASA configuration | Pages 92-96 | Assignment stories need filters, conditions, parameters, priority ordering, and save. |
| Campaigns and subscriptions | Pages 122-141 | Assignment macros need variants for campaign/subscription-specific fields. |
| Experiments | Pages 147-180+ | Experiments need target groups, variant shares, import macros, traffic split, and activation states. |
| Validate and Validator | Pages 218-224 | Validation stories need table filtering, details navigation, form inputs, calculation, output assertions. |

## Canonical verb map

The author may use natural phrasing, but the compiler should resolve to these canonical intents.

| Canonical verb | Intent family | Common aliases | Meaning |
|---|---|---|---|
"""
for v,intent,aliases,meaning in verbs:
    md += f"| `{v}` | `{intent}` | {aliases} | {meaning} |\n"
md += """

## Domain taxonomy

### Product surfaces

```text
""" + "\n".join(f"- {x}" for x in surfaces) + """
```

### Component types

```text
""" + "\n".join(f"- {x}" for x in component_types) + """
```

### Assignment and experiment types

```text
""" + "\n".join(f"- {x}" for x in assignment_types) + """
```

### Condition and targeting types

```text
""" + "\n".join(f"- {x}" for x in condition_types) + """
```

### Vendor filter types

```text
""" + "\n".join(f"- {x}" for x in filter_types) + """
```

### Assertion types

```text
""" + "\n".join(f"- {x}" for x in assertion_types) + """
```

## Interaction template matrix

| Family | Template | Example source line | Compiler IR | Generated Gherkin shape |
|---|---|---|---|---|
"""
for fam,template,example,ir,gherkin in interaction_rows:
    safe=lambda s: s.replace('|','\\|')
    md += f"| {fam} | {template} | {safe(example)} | `{safe(ir)}` | `{safe(gherkin)}` |\n"
md += """

## Recommended source grammar

The source grammar can stay human-readable, but the compiler should enforce a limited set of sentence shapes.

```ebnf
ContextStatement ::= "All descendant cases" ContextPredicate
ContextOverride  ::= "For this case only," OverridePredicate
CaseTitle        ::= DomainVerb DomainObject [Qualifier]
UiStep           ::= ActionVerb QuotedLabel [Preposition Value]
FieldStep        ::= ("Fill" | "Set") QuotedField "with" Value
ChoiceStep       ::= ("Choose" | "Select") QuotedOption
ToggleStep       ::= ("Check" | "Toggle" | "Enable" | "Disable") ControlLabel
CollectionStep   ::= ("Add" | "Remove") CollectionObject
SaveStep         ::= "Save" DomainObject
Assertion        ::= Subject "should" ExpectedState
```

This is intentionally not arbitrary English. It is a controlled authoring language with synonyms, typed labels, and explicit override phrases.

## Example: one human source into canonical Gherkin

Human source:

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

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.
```

Generated Gherkin target:

```gherkin
Feature: DPS Price Schemes - Delivery Fee components

  Scenario: Create a flat Delivery Fee component
    Given I am using the inherited DPS context
    And I am on the DPS Dashboard
    And the active environment is staging
    And an active Global Entity is selected
    When I open the "Price Schemes" surface
    And I open the "Components" tab
    And I choose the "Delivery Fee" component type
    And I fill the "Base Component Name" field with a unique value like "Sample flat Delivery Fee"
    And I check the "Flat Delivery Fee" checkbox
    And I fill the "Delivery Fee" field with "2.50"
    And I save the component configuration
    And I write a short reason in the save-comment prompt
    And I save the comment prompt
    Then a save confirmation or comment prompt should be visible
    And the relevant DPS listing table should contain the created record
```

Compiler IR sketch:

```json
{
  "intent": "price.schemes.components.delivery.fee.create.flat",
  "context": ["auth.loggedIn", "env.staging", "geid.active"],
  "macroExpansion": [
    "dps.openDashboard",
    "dps.openSurface:Price Schemes",
    "dps.openTab:Components",
    "component.chooseType:Delivery Fee",
    "component.deliveryFee.configureFlat",
    "record.saveWithComment",
    "listing.assertCreatedRecord"
  ]
}
```

## Candidate Cucumber parameter types

```ts
defineParameterType({ name: 'dpsSurface', regexp: /Price Schemes|Components|Automatic Assignments|Component Overrides|Subscriptions|Campaigns|Experiments|Validate|Vendors|Validator/ });
defineParameterType({ name: 'componentType', regexp: /Delivery Fee|Minimum Order Value|Fleet Delay Fee|Basket Value|Service Fee|Priority Fee|Saver Fee|Bad Weather Surcharge|Long Distance Fee|Payment Method Fee|Logistics Fee/ });
defineParameterType({ name: 'assignmentType', regexp: /Automatic Assignment|ASA|Component Override|Subscription Rule|Campaign|Standard Experiment|Incentive Experiment|Subscriber Experiment|Switchback Test|Multi-Armed Bandit/ });
defineParameterType({ name: 'conditionType', regexp: /Vendor Group Filter|Customer Location|Time Recurrence|High Value Action|HVA|Customer Attributes|Co-Funding|Parent Vertical|Traffic Split|Target Group|Priority/ });
defineParameterType({ name: 'fieldLabel', regexp: /[^\"]+/ });
defineParameterType({ name: 'visibleLabel', regexp: /[^\"]+/ });
defineParameterType({ name: 'moneyAmount', regexp: /\d+(\.\d{1,2})?/ });
defineParameterType({ name: 'percentage', regexp: /\d+(\.\d+)?%?/ });
```

These parameter types should be generated from the vocabulary catalog, not hand-maintained in many step files.

## Macro catalog estimate

| Macro group | Examples | Needed because |
|---|---|---|
| Context macros | `auth.loggedIn`, `env.staging`, `geid.active` | Avoids repeating setup in every case. |
| Navigation macros | `dps.openDashboard`, `dps.openSurface`, `dps.openTab` | DPS navigation is repeated across almost every story. |
| Component macros | `component.create`, `deliveryFee.configureFlat`, `fleetDelayFee.configureAbsolute` | Component forms share structure but vary by type and mode. |
| Assignment macros | `asa.configureBasics`, `subscription.configure`, `campaign.configure`, `experiment.configure` | Assignment forms are long and repetitive. |
| Condition macros | `condition.addTimeRecurrence`, `condition.addCustomerLocation`, `condition.addHVA` | Conditions appear across ASA, subscriptions, campaigns, experiments. |
| Filter macros | `vendorFilter.add`, `vendorFilter.setValue`, `vendorFilter.load` | Vendor filters are repeated across assignments and validation. |
| Priority macros | `priority.openEditor`, `priority.dragToRank`, `priority.save` | Priority ordering is a cross-cutting interaction. |
| Persistence macros | `record.save`, `record.saveWithComment`, `comment.search` | Save prompts and comments are shared behavior. |
| Validator macros | `validator.fillCustomerDetails`, `validator.fillOrderDetails`, `validator.inspectOutput` | Validator is a specialized form and output surface. |
| File macros | `csv.downloadTemplate`, `csv.chooseFile`, `csv.upload` | Co-funding requires file upload rather than normal form fields. |

A practical first implementation probably needs:

```text
- 20-25 generic Cucumber step definitions
- 8-12 assertion step definitions
- 10-15 context/override statement parsers
- 30-45 DPS domain macros
- 60-100 domain catalog entries across surfaces, fields, components, filters, conditions, and buttons
```

## Estimated Gherkin enhancement path

| Layer | What it adds | Effort | Estimated coverage |
|---|---|---|---|
"""
for layer,adds,effort,cov in coverage_table:
    md += f"| {layer} | {adds} | {effort} | {cov} |\n"
md += """

The realistic target is not 100% automatic interpretation of natural language. The realistic target is **95%+ deterministic compilation of approved source sentences**, with lint errors and suggestions for the rest.

## Compiler responsibilities

```text
1. Traverse the source tree.
2. Collect human-language context fragments along each path.
3. Parse each case source into candidate statements.
4. Normalize synonyms with a lightweight NLP pass.
5. Resolve verbs, entities, labels, values, and assertions against the catalog.
6. Apply explicit override rules.
7. Expand domain macros into executable plan nodes.
8. Generate canonical Gherkin and support-code manifests.
9. Emit diagnostics for ambiguity, unsupported verb-entity pairs, unsafe context, missing fixtures, and stale vocabulary.
```

## Lint rules to protect the philosophy

```text
Allowed:
- Visible labels, user-facing surfaces, fields, buttons, tabs, dialogs, tables, rows, and notifications.
- Domain terms from the DPS catalog.
- Explicit context and override phrases.
- Concrete UI micro-steps when they describe user effort.

Rejected:
- CSS selectors, XPath, DOM classes, React component names, implementation IDs, API endpoints, network mocking, fixed sleeps.
- Ambiguous controls like "click Save" when more than one Save control is visible.
- Implicit safety overrides, especially production mutation, write access, or auth changes.
- Unsupported verb-entity combinations such as "approve Delivery Fee" unless the capability matrix explicitly allows them.
```

## Open design decisions

| ID | Decision | Recommendation |
|---|---|---|
| V-001 | Should `click` be allowed? | Yes, as an alias of `press`, but diagnostics should prefer `Press "Save"` or domain verbs like `Save the component configuration`. |
| V-002 | Should authors write `configure`? | Yes for macro-level stories, but the compiler should expand it into concrete UI leaves or require additional lines. |
| V-003 | Should local source files contain Gherkin? | Not necessarily. Human source should be compiled into generated Gherkin; Gherkin remains the compatibility target. |
| V-004 | How strict should quotes be? | Require quotes around visible labels and fields at first. This reduces ambiguity and makes GFM preview clearer. |
| V-005 | How are repeated field groups represented? | Start with readable lines like `Add another interval` and introduce lightweight tables only when needed. |

## Recommended next step

Use this map to build the first catalog-backed parser in three slices:

1. **Context + navigation + basic forms:** logged/staging/GEID context, open surfaces, choose tabs, fill fields, save, confirmation.
2. **DPS components:** component type catalog, component creation macro, component-specific configuration macros.
3. **Assignments + validation:** vendor filters, conditions, priority ordering, validators, table assertions.

Once these slices compile successfully, the remaining vocabulary should be added only when a stakeholder-written sample fails with a useful diagnostic.
"""

md_path = out_dir/'dps-human-spec-vocabulary-map-v0.1.md'
md_path.write_text(md, encoding='utf-8')

# CSV catalog
csv_path = out_dir/'dps-human-spec-canonical-step-catalog-v0.1.csv'
with csv_path.open('w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
    writer.writerow(['family','template','example_source_line','compiler_ir','generated_gherkin_shape'])
    for row in interaction_rows:
        writer.writerow(row)

# JSON catalog draft
catalog = {
    'version': '0.1',
    'baselines': {
        'strategy': 'ui-test-pipeline-living-strategy-v0.9',
        'stakeholderSamples': 'dps-human-written-spec-samples-v0.2/latest',
        'sourceManual': 'DPS User Manual (1).pdf'
    },
    'corpusStats': {
        'caseFilesInspected': len(case_files),
        'humanSourceLinesInspected': len(source_lines),
        'observedVerbCounts': dict(verb_counts.most_common())
    },
    'verbs': [
        {'canonical': v, 'intent': intent, 'aliases': [a.strip() for a in aliases.split(',')], 'meaning': meaning}
        for v,intent,aliases,meaning in verbs
    ],
    'taxonomies': {
        'surfaces': surfaces,
        'componentTypes': component_types,
        'assignmentTypes': assignment_types,
        'conditionTypes': condition_types,
        'vendorFilterTypes': filter_types,
        'assertionTypes': assertion_types,
    },
    'interactionTemplates': [
        {'family': fam, 'template': template, 'example': example, 'compilerIR': ir, 'generatedGherkinShape': gherkin}
        for fam,template,example,ir,gherkin in interaction_rows
    ],
    'estimatedImplementation': {
        'genericStepDefinitions': '20-25',
        'assertionStepDefinitions': '8-12',
        'contextOverrideParsers': '10-15',
        'dpsDomainMacros': '30-45',
        'domainCatalogEntries': '60-100',
        'targetDeterministicCoverage': '95%+ of approved source sentences after catalog hardening'
    }
}
json_path = out_dir/'dps-human-spec-compiler-catalog-draft-v0.1.json'
json_path.write_text(json.dumps(catalog, indent=2), encoding='utf-8')

# Make a latest alias for md/json/csv
for src, dstname in [
    (md_path,'dps-human-spec-vocabulary-map-latest.md'),
    (csv_path,'dps-human-spec-canonical-step-catalog-latest.csv'),
    (json_path,'dps-human-spec-compiler-catalog-draft-latest.json')
]:
    shutil.copyfile(src, out_dir/dstname)

# Build DOCX from markdown using existing converter
import subprocess, sys
subprocess.run(['python', '/mnt/data/md_to_docx.py', str(md_path), str(out_dir/'dps-human-spec-vocabulary-map-v0.1.docx')], check=True)
shutil.copyfile(out_dir/'dps-human-spec-vocabulary-map-v0.1.docx', out_dir/'dps-human-spec-vocabulary-map-latest.docx')

# Zip bundle
zip_path = out_dir/'dps-human-spec-vocabulary-map-v0.1.zip'
with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as z:
    for p in [md_path, out_dir/'dps-human-spec-vocabulary-map-v0.1.docx', csv_path, json_path]:
        z.write(p, arcname=p.name)
shutil.copyfile(zip_path, out_dir/'dps-human-spec-vocabulary-map-latest.zip')
print('wrote', md_path, csv_path, json_path, zip_path)
