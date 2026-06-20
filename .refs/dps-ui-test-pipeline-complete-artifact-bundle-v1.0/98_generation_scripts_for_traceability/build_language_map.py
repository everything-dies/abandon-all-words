from pathlib import Path
import re, json, csv, zipfile, collections, textwrap

sample_root = Path('/mnt/data/dps-human-written-spec-samples-v0.2/src')
out_dir = Path('/mnt/data/dps-gherkin-enhancement-language-map-v0.1')
out_dir.mkdir(parents=True, exist_ok=True)

case_files = sorted(sample_root.rglob('*.case.md'))
context_files = sorted([p for p in sample_root.rglob('*.md') if p.name.endswith('_context.spec.md') or p.name.endswith('.context.md')])

statements = []
for p in case_files:
    txt = p.read_text(encoding='utf-8')
    m = re.search(r'## Human-written source spec sample\n\n(.*?)(?:\n## Compiler interpretation notes|\Z)', txt, flags=re.S)
    if not m:
        continue
    body = m.group(1).strip()
    for line in body.splitlines():
        line = line.strip().lstrip('- ').strip()
        if line:
            statements.append(line)

first = collections.Counter()
quoted = collections.Counter()
for s in statements:
    tokens = re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?|\([^)]+\)|\d+", s)
    if tokens:
        first[tokens[0].lower()] += 1
    for q in re.findall(r'"([^"]+)"', s):
        quoted[q] += 1

pattern_specs = [
    ('Context setup', r'^(Start from|Use staging|Use a logged|For this case|Do not|Ignore|For Woowa)', 'Given/context'),
    ('Navigation and page/section selection', r'^(Open|Go to|Find|Choose|Select).*', 'When/navigation'),
    ('Form field entry', r'^(Fill|Input|Enter|Write).*', 'When/form'),
    ('Set/select values and options', r'^(Set|Select|Choose).*', 'When/form'),
    ('Toggle/check/activate', r'^(Toggle|Activate|Deactivate|Enable|Check|Tick|Untick|\(Un\)Tick).*', 'When/control-state'),
    ('Add/remove dynamic rows or blocks', r'^(Add|Remove).*', 'When/collection'),
    ('Search/filter/load lists', r'^(Search|Filter|Load Vendors|Add Filter|Edit .*filter).*', 'When/table-filter'),
    ('Import/upload/download files', r'^(Import|Upload|Download|Load the saved \.csv|Choose the saved CSV).*', 'When/file'),
    ('Priority ordering / drag-and-drop', r'^(Drag|Reorder|Set the desired priority).*', 'When/ordering'),
    ('Save/cancel/submit/continue', r'^(Save|Cancel|Request|Submit|Continue|Review).*', 'When/persistence'),
    ('Assertions and visible results', r'(should appear|appears|is visible|are visible|matches|contains|accepts|confirms|updates|should show|appears when|visible|created or updated record)', 'Then/assertion'),
]
pattern_counts = []
for label, pat, phase in pattern_specs:
    count = sum(1 for s in statements if re.search(pat, s, flags=re.I))
    example = next((s for s in statements if re.search(pat, s, flags=re.I)), '')
    pattern_counts.append({'label': label, 'phase': phase, 'count': count, 'example': example})

# Manual curated catalog based on generated samples and DPS manual.
taxonomies = {
    'context': {
        'persona': ['logged-in DPS user', 'DPS read user', 'DPS write user', 'Ops Portal user', 'external access requester'],
        'environment': ['staging', 'production'],
        'session_state': ['logged', 'public', 'external'],
        'scope': ['Global Entity ID', 'country', 'namespace', 'brand', 'region'],
        'safety': ['non-production', 'read-only', 'write-enabled', 'external-flow', 'non-runtime-candidate'],
        'override_phrases': ['For this case only', 'For this folder only', 'override', 'instead of', 'unless this case explicitly says otherwise'],
    },
    'product_areas': [
        'access', 'entity-selection', 'comments', 'price-schemes', 'components', 'assignments', 'automatic-assignments',
        'component-overrides', 'subscriptions', 'campaigns', 'experiments', 'validate', 'vendors', 'validator', 'co-funding', 'optimizations'
    ],
    'component_types': [
        'Delivery Fee', 'Minimum Order Value', 'Fleet Delay Fee', 'Basket Value', 'Service Fee', 'Priority Fee', 'Saver Fee',
        'Bad Weather Surcharge', 'Long Distance Fee', 'Payment Method Fee', 'Logistics Fee', 'Cash on Delivery'
    ],
    'assignment_types': [
        'Automatic Scheme Assignment', 'Automatic Assignment', 'Component Override', 'Subscription', 'Campaign', 'Meal For One',
        'Standard Experiment', 'Incentive Experiment', 'Subscriber Experiment', 'Switchback Test', 'Multi-Armed Bandit',
        'Partial Experiment', 'Concurrent Experiment', 'Country Fallback', 'HVA Assignment', 'HVA Experiment'
    ],
    'condition_types': [
        'High Value Action', 'Customer Location', 'Time Recurrence', 'Customer Attribute', 'Zones', 'Parent Verticals',
        'Vendor Group Filters', 'AB Test', 'Activation Date', 'Chain ID', 'Chain name', 'Customer Types', 'Delivery Types',
        'Key Account', 'Marketing Tag', 'Name', 'Tags', 'Vendor IDs', 'Vertical Type', 'Zone IDs', 'Zone Names'
    ],
    'validation_entities': [
        'Vendors tab', 'Validator tab', 'vendor filter', 'assignment details', 'scheme details', 'component details',
        'customer details', 'subscription details', 'order details', 'validator calculation output', 'Delivery Fee output',
        'Service Fee output', 'Minimum Order Value output', 'Payment Method Fee override output'
    ],
    'data_types': [
        'short text', 'unique text', 'long comment', 'currency amount', 'percentage', 'integer', 'decimal', 'date', 'date range',
        'time', 'timestamp', 'duration', 'boolean', 'enum value', 'ID', 'Global Entity ID', 'namespace', 'vendor code', 'vendor ID',
        'chain ID', 'zone ID', 'latitude', 'longitude', 'CSV file', 'JSON output', 'priority rank', 'range/threshold interval'
    ],
    'ui_surfaces': [
        'tab', 'sub-tab', 'page', 'card', 'form', 'dialog', 'drawer', 'modal', 'dropdown', 'combobox', 'search box', 'text field',
        'textarea', 'checkbox', 'radio', 'toggle', 'button', 'link', 'table', 'table row', 'table cell', 'three-dot menu',
        'tooltip', 'priority editor', 'CSV uploader', 'validator result area'
    ]
}

semantic_verbs = [
    {
        'canonical': 'open',
        'aliases': ['open', 'go to', 'navigate to', 'start from'],
        'parameters': ['surface'],
        'examples': ['Open "Price Schemes".', 'Open "Validate".'],
        'intent': 'ui.navigation.open(surface)',
        'notes': 'Should map to visible tabs, app cards, pages, dialogs, or sections.'
    },
    {
        'canonical': 'choose',
        'aliases': ['choose', 'select', 'pick'],
        'parameters': ['option', 'optional target'],
        'examples': ['Choose "Delivery Fee".', 'Select the Global Entity ID from the top-right dropdown menu.'],
        'intent': 'ui.selection.choose(option, target?)',
        'notes': 'Resolver decides dropdown vs tab vs radio vs component type from catalog/context.'
    },
    {
        'canonical': 'fill',
        'aliases': ['fill', 'input', 'enter', 'write'],
        'parameters': ['field', 'value'],
        'examples': ['Fill "Base Component Name" with a unique value like "Sample flat Delivery Fee".'],
        'intent': 'ui.form.fill(field, value)',
        'notes': 'Use field label/accessibility name. Avoid name attributes and DOM selectors.'
    },
    {
        'canonical': 'set',
        'aliases': ['set', 'define', 'configure'],
        'parameters': ['target', 'value or structure'],
        'examples': ['Set Start Date and End Date.', 'Set Fleet Delay thresholds.'],
        'intent': 'ui.form.set(target, value)',
        'notes': 'Good for complex values where a field may expand into multiple controls.'
    },
    {
        'canonical': 'toggle',
        'aliases': ['toggle', 'activate', 'deactivate', 'enable', 'turn on', 'turn off'],
        'parameters': ['control', 'state'],
        'examples': ['Toggle All Day on.', 'Activate Experiment ON.'],
        'intent': 'ui.control.toggle(control, state)',
        'notes': 'Normalize ON/OFF and active/inactive into boolean state.'
    },
    {
        'canonical': 'check',
        'aliases': ['check', 'tick', 'untick', 'uncheck'],
        'parameters': ['checkbox', 'state'],
        'examples': ['Check the Flat Delivery Fee box.'],
        'intent': 'ui.control.check(checkbox, state)',
        'notes': 'Checkbox-specific specialization of toggle.'
    },
    {
        'canonical': 'add',
        'aliases': ['add', 'add more', 'create another'],
        'parameters': ['item', 'collection'],
        'examples': ['Add More Intervals if needed.', 'Add Target Group if needed.'],
        'intent': 'ui.collection.add(item, collection?)',
        'notes': 'Creates repeatable form rows/blocks such as intervals, target groups, filters, component types.'
    },
    {
        'canonical': 'remove',
        'aliases': ['remove', 'drop', 'delete'],
        'parameters': ['item'],
        'examples': ['Remove a filter if needed.'],
        'intent': 'ui.collection.remove(item)',
        'notes': 'Should be guarded because delete-like actions may be destructive.'
    },
    {
        'canonical': 'save',
        'aliases': ['save', 'submit', 'request access', 'continue to review'],
        'parameters': ['record or flow step'],
        'examples': ['Save the component configuration.', 'Request access when the information is correct.'],
        'intent': 'ui.persistence.submit(action)',
        'notes': 'Often expands into save + comment prompt + confirmation assertion.'
    },
    {
        'canonical': 'assert-visible',
        'aliases': ['appears', 'is visible', 'should appear', 'should be visible', 'contains'],
        'parameters': ['visible target'],
        'examples': ['The created or updated record appears in the relevant DPS listing table.'],
        'intent': 'ui.assert.visible(target)',
        'notes': 'Primary assertion family for notifications, dialogs, forms, tables, output sections.'
    },
    {
        'canonical': 'filter',
        'aliases': ['filter', 'search', 'load vendors', 'add filter', 'edit filter'],
        'parameters': ['filter type', 'filter value'],
        'examples': ['Add Filter to filter vendor based on a selected condition.'],
        'intent': 'ui.table.filter(table, filterType, value)',
        'notes': 'Central to Validate > Vendors and assignment vendor targeting.'
    },
    {
        'canonical': 'import-upload',
        'aliases': ['import', 'upload', 'download template', 'choose CSV file'],
        'parameters': ['file action', 'file type'],
        'examples': ['Upload a basket-value co-funding CSV from the Validate tab.'],
        'intent': 'ui.file.transfer(action, file)',
        'notes': 'Requires generated fixture files and file upload handling in Playwright.'
    },
    {
        'canonical': 'reorder',
        'aliases': ['reorder', 'drag', 'move priority'],
        'parameters': ['items', 'target order'],
        'examples': ['Drag priorities into the desired order.'],
        'intent': 'ui.ordering.reorder(list, order)',
        'notes': 'Priority editors may use drag-and-drop or explicit controls; hide implementation behind macro.'
    }
]

interaction_patterns = [
    ['Context fragment', 'All cases under this folder start as a logged-in DPS user.', 'context.auth.loggedIn(persona)', 'Inherited unless explicitly overridden.'],
    ['Explicit override', 'For this case only, use the external access-request wizard instead of the DPS Dashboard.', 'context.override(surface=external)', 'Requires explicit override phrase.'],
    ['Open section/tab', 'Open "Price Schemes".', 'ui.navigation.open(section)', 'Generated as When.'],
    ['Choose domain option', 'Choose "Delivery Fee".', 'ui.selection.choose(componentType)', 'Context determines tab/list/dropdown.'],
    ['Fill field', 'Fill "Delivery Fee" with "2.50".', 'ui.form.fill(field, money)', 'Catalog maps label to locator and data type.'],
    ['Set threshold/range', 'Set Drive Distance range and Add More Intervals if needed.', 'ui.interval.configure(kind, rows)', 'Likely macro, not a single Playwright call.'],
    ['Toggle state', 'Activate Experiment ON.', 'ui.control.toggle(Activate Experiment, true)', 'Boolean normalized.'],
    ['Check checkbox', 'Check the Flat Delivery Fee box.', 'ui.control.check(Flat Delivery Fee, true)', 'Checkbox semantic.'],
    ['Save with comment', 'Save the component configuration. When the save-comment prompt appears, write a short reason.', 'macro.saveWithOptionalComment(recordType)', 'Common DPS macro.'],
    ['Table assertion', 'The Delivery Fee table should contain the unique component name.', 'ui.assert.tableContains(table, record)', 'Requires record reference.'],
    ['Notification assertion', 'A save confirmation appears.', 'ui.assert.notificationVisible(kind=save)', 'Reusable global assertion.'],
    ['Filter table', 'Add Filter to filter vendor based on a selected condition.', 'ui.table.addFilter(table, type, value)', 'Vendor filter grammar.'],
    ['Open details menu', 'Open the three-vertical-points menu to display details.', 'ui.table.openRowMenu(row, menu)', 'Visible row action.'],
    ['File upload', 'Choose the saved CSV file and Upload CSV File.', 'ui.file.upload(field, fixture)', 'Needs fixture generation.'],
    ['Validator run', 'Run the validator calculation.', 'macro.validator.calculate()', 'Fills inputs then calculates and asserts output.']
]

parameter_types = [
    ['persona', 'dps-read|dps-write|ops-portal-user|external-access-requester', 'auth/session setup'],
    ['environment', 'staging|production', 'base URL and safety guard'],
    ['section', 'Price Schemes|Campaigns|Automatic Assignments|Experiments|Validate|...', 'navigation'],
    ['componentType', '|'.join(taxonomies['component_types']), 'component-specific macro resolution'],
    ['assignmentType', '|'.join(taxonomies['assignment_types']), 'assignment macro resolution'],
    ['experimentType', 'Standard Experiment|Incentive Experiment|Subscriber Experiment|Switchback Test|Multi-Armed Bandit|Partial Experiment|Concurrent Experiment', 'experiment macros'],
    ['fieldLabel', 'user-visible field label', 'locator by label / associated control'],
    ['controlLabel', 'user-visible button/toggle/checkbox label', 'role-based locator'],
    ['money', 'decimal amount with currency semantics', 'field formatter and assertions'],
    ['percentage', 'number with percent semantics', 'field formatter and assertions'],
    ['dateRange', 'start date + end date', 'date picker or text input macro'],
    ['timeRange', 'start time + end time', 'time controls'],
    ['thresholdInterval', 'min/max/fee rows', 'repeatable rows'],
    ['recordRef', 'unique value or previously created object', 'table and detail assertions'],
    ['filterType', '|'.join(taxonomies['condition_types']), 'filter builder'],
    ['fileRef', 'generated or attached CSV file', 'Playwright file upload'],
    ['visibilityTarget', 'notification|dialog|form|table row|validator output section', 'assertion']
]

macro_families = [
    ['context.logged-dps', 'Resolve auth state, environment, Global Entity, and permissions.', 'Given I am signed in as a {persona}; And I am using {environment}; And a Global Entity is selected'],
    ['open.dps.area', 'Navigate to one DPS tab/sub-tab, waiting for the stable UI landmark.', 'When I open the {section} section'],
    ['component.create.base', 'Open Price Schemes > Components > component type > create new component.', 'When I start creating a {componentType} component'],
    ['component.configure.<type>', 'Specialized form macros for Delivery Fee, MOV, Fleet Delay, etc.', 'When I configure the {componentType} component with ...'],
    ['assignment.create.base', 'Open assignment area and create assignment/rule/override.', 'When I start creating a {assignmentType}'],
    ['condition.configure', 'Build HVA, location, time recurrence, customer attributes, vendor filters.', 'When I configure {conditionType} with ...'],
    ['priority.reorder', 'Open priority editor, drag or otherwise reorder rows, save, assert row order.', 'When I reorder {assignmentType} priorities'],
    ['save.with-comment', 'Save record; handle optional comment prompt; assert save notification.', 'When I save the {recordType} with comment {comment}'],
    ['table.row.assert', 'Assert created/updated/deleted row state by record reference.', 'Then the {table} table should contain {recordRef}'],
    ['validate.vendors.filter', 'Add/edit filters, load vendors, inspect assignments/schemes/components.', 'When I filter Vendors by {filterType}'],
    ['validator.calculate', 'Fill customer/order/subscription inputs, calculate, assert output sections.', 'When I calculate DPS Validator output'],
    ['file.csv.upload', 'Generate/download/choose/upload CSV fixtures and assert result.', 'When I upload a {fileRef} CSV'],
]

canonical_gherkin_templates = [
    'Given I am signed in as a {persona}',
    'Given I am using the {environment} environment',
    'Given the active Global Entity is {geid}',
    'Given this case overrides {contextProperty} with {contextValue}',
    'When I open the {section} section',
    'When I choose {option} from {surface}',
    'When I start creating a {componentType} component',
    'When I start creating a {assignmentType}',
    'When I fill the {fieldLabel} field with {value}',
    'When I set {controlLabel} to {state}',
    'When I add a {collectionItem} to {collection}',
    'When I remove {collectionItem} from {collection}',
    'When I configure {conditionType} with {conditionValues}',
    'When I upload the {fileRef} file through {surface}',
    'When I save the {recordType} configuration',
    'When I save the comment prompt with {comment}',
    'Then I should see a {notificationType} confirmation',
    'Then the {tableName} table should contain {recordRef}',
    'Then the {tableName} table should not contain {recordRef}',
    'Then the {outputArea} should show {outputSection}',
]

coverage_estimate = {
    'corpus': {
        'case_files': len(case_files),
        'context_files': len(context_files),
        'source_statements': len(statements),
        'unique_first_tokens': len(first),
        'top_first_tokens': first.most_common(20),
        'top_quoted_labels': quoted.most_common(30),
        'pattern_counts': pattern_counts,
    },
    'recommendation': {
        'canonical_step_templates': '20-30 for the first generated Gherkin layer',
        'custom_parameter_types': '15-20',
        'macro_families': '12-18 initially; around 25 once all experiment variants are mature',
        'domain_enum_entries': '80-120 labels/entities/conditions/field aliases for DPS v1',
        'playwright_leaf_routines': '50-80 reusable routines if the UI catalog is clean; more if controls are inconsistent',
        'mvp_coverage_estimate': '60-70% of the sample statements with generic UI grammar + inherited context',
        'phase_2_coverage_estimate': '80-90% with component/assignment/experiment macros and table/assertion catalog',
        'phase_3_coverage_estimate': '90-95% with validator/file-upload/priority-editor specializations and authoring diagnostics',
        'manual_review_needed': 'remaining 5-10%: ambiguous phrases, product-specific caveats, external access request flows, and one-off conceptual slides'
    }
}

catalog = {
    'name': 'DPS Gherkin enhancement language map',
    'version': '0.1',
    'created_from': [
        'DPS User Manual (1).pdf',
        'dps-human-written-spec-samples-v0.2'
    ],
    'strategy_baseline': 'ui-test-pipeline-living-strategy-v0.9',
    'source_model': 'human-language context fragments and case files compiled by a Vite plugin into standard Gherkin/Cucumber/Playwright artifacts',
    'taxonomies': taxonomies,
    'semantic_verbs': semantic_verbs,
    'interaction_patterns': interaction_patterns,
    'parameter_types': parameter_types,
    'macro_families': macro_families,
    'canonical_gherkin_templates': canonical_gherkin_templates,
    'coverage_estimate': coverage_estimate,
}

json_path = out_dir/'dps-language-catalog-v0.1.json'
json_path.write_text(json.dumps(catalog, indent=2, ensure_ascii=False), encoding='utf-8')

csv_path = out_dir/'dps-step-template-inventory-v0.1.csv'
with csv_path.open('w', newline='', encoding='utf-8') as f:
    w=csv.writer(f)
    w.writerow(['category','canonical','aliases','parameters','example source phrase','intent','notes'])
    for v in semantic_verbs:
        w.writerow(['semantic verb', v['canonical'], '; '.join(v['aliases']), '; '.join(v['parameters']), ' / '.join(v['examples']), v['intent'], v['notes']])
    for label, example, intent, notes in interaction_patterns:
        w.writerow(['interaction pattern', label, '', '', example, intent, notes])
    for name, pattern, usage in parameter_types:
        w.writerow(['parameter type', name, '', pattern, '', usage, ''])
    for name, desc, gherkin in macro_families:
        w.writerow(['macro family', name, '', '', '', gherkin, desc])

# Markdown document.
def md_table(headers, rows):
    lines=[]
    lines.append('| ' + ' | '.join(headers) + ' |')
    lines.append('| ' + ' | '.join(['---']*len(headers)) + ' |')
    for row in rows:
        safe=[]
        for cell in row:
            text=str(cell).replace('\n','<br>').replace('|','\\|')
            safe.append(text)
        lines.append('| ' + ' | '.join(safe) + ' |')
    return '\n'.join(lines)

interaction_rows = [[p['label'], p['phase'], p['count'], p['example']] for p in pattern_counts]
verb_rows = [[v['canonical'], ', '.join(v['aliases']), ', '.join(v['parameters']), '<br>'.join(v['examples']), v['intent']] for v in semantic_verbs]
param_rows = parameter_types
macro_rows = macro_families

sample_generated = '''Human source:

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
'''

md = f'''# DPS Gherkin enhancement language map v0.1

This document maps the vocabulary needed to turn the stakeholder-facing DPS source specs into generated Gherkin/Cucumber/Playwright artifacts.

It is based on:

- `DPS User Manual (1).pdf`
- `dps-human-written-spec-samples-v0.2`
- primary strategy baseline: `ui-test-pipeline-living-strategy-v0.9`

The core conclusion is that the enhancement should be implemented **outside Gherkin**, inside the Vite plugin compiler. Human-written source files stay friendly and concrete; the compiler emits standard Gherkin, Cucumber step bindings, macro expansion plans, and Playwright execution routines.

## Corpus snapshot

The generated stakeholder sample corpus contains:

- {len(case_files)} human-written case files
- {len(context_files)} context or vocabulary files
- {len(statements)} extracted source statements
- {len(first)} unique first tokens before normalization

The repeated first tokens collapse into a much smaller semantic action set. For example, `click`, `press`, `save`, `request`, and `continue` become persistence/action verbs; `choose`, `select`, and `pick` become selection verbs; `tick`, `check`, `activate`, and `toggle` become state-control verbs.

## Interaction distribution from the sample corpus

{md_table(['Interaction family','Generated phase','Approx. matching statements','Example'], interaction_rows)}

## Recommended language model

The authoring language should have six layers:

1. **Context fragments**: inherited human-language setup and safety statements.
2. **Goal line**: one short description of the user story.
3. **Concrete UI steps**: visible actions such as opening tabs, choosing options, filling fields, checking boxes, saving, and filtering tables.
4. **Assertions**: visible confirmations, table rows, dialogs, forms, and validator output sections.
5. **Domain intent tuple**: compiler-resolved `{{verb, entity, target, modifiers, context}}`.
6. **Macro expansion**: deterministic plans that emit Gherkin and call Playwright leaf routines.

## Semantic verb inventory

{md_table(['Canonical verb','Accepted aliases','Parameters','Example source phrases','Compiler intent'], verb_rows)}

## Domain taxonomies

### Context taxonomy

```json
{json.dumps(taxonomies['context'], indent=2)}
```

### Product areas

```text
{', '.join(taxonomies['product_areas'])}
```

### Component types

```text
{', '.join(taxonomies['component_types'])}
```

### Assignment and experiment types

```text
{', '.join(taxonomies['assignment_types'])}
```

### Condition and filter types

```text
{', '.join(taxonomies['condition_types'])}
```

### Validation entities

```text
{', '.join(taxonomies['validation_entities'])}
```

### UI surfaces

```text
{', '.join(taxonomies['ui_surfaces'])}
```

### Data types

```text
{', '.join(taxonomies['data_types'])}
```

## Parameter types for generated Cucumber Expressions

{md_table(['Parameter type','Recognized values or shape','Compiler/runtime use'], param_rows)}

## Canonical Gherkin step templates

The compiler should generate a small number of canonical Gherkin steps. The human source should not need to contain these exact forms.

```gherkin
''' + '\n'.join(canonical_gherkin_templates) + '''
```

## Macro families

{md_table(['Macro family','Purpose','Generated Gherkin direction'], macro_rows)}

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

{sample_generated}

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
5. Decide how strict the compiler should be when a statement is grammatical but the `{{verb, entity}}` capability is not supported.
6. Decide whether table assertions should prefer natural record references, explicit names, or compiler-generated fixture aliases.

## Appendix A: top visible labels from the sample corpus

```text
''' + '\n'.join(f'{label}: {count}' for label, count in quoted.most_common(50)) + '''
```

## Appendix B: top first tokens before normalization

```text
''' + '\n'.join(f'{token}: {count}' for token, count in first.most_common(50)) + '''
```
'''

md_path = out_dir/'dps-gherkin-enhancement-language-map-v0.1.md'
md_path.write_text(md, encoding='utf-8')

# lightweight README
(out_dir/'README.md').write_text('''# DPS Gherkin enhancement language map v0.1

Files in this package:

- `dps-gherkin-enhancement-language-map-v0.1.md` - stakeholder/engineering mapping document.
- `dps-language-catalog-v0.1.json` - machine-readable seed catalog for the Vite plugin.
- `dps-step-template-inventory-v0.1.csv` - tabular inventory of verbs, patterns, parameter types, and macros.

This package is derived from `DPS User Manual (1).pdf`, the human-written sample specs, and the primary strategy document baseline v0.9.
''', encoding='utf-8')

zip_path = Path('/mnt/data/dps-gherkin-enhancement-language-map-v0.1.zip')
with zipfile.ZipFile(zip_path, 'w', compression=zipfile.ZIP_DEFLATED) as z:
    for p in out_dir.rglob('*'):
        z.write(p, p.relative_to(out_dir.parent))

# latest aliases
latest_md = Path('/mnt/data/dps-gherkin-enhancement-language-map-latest.md')
latest_json = Path('/mnt/data/dps-language-catalog-latest.json')
latest_csv = Path('/mnt/data/dps-step-template-inventory-latest.csv')
latest_zip = Path('/mnt/data/dps-gherkin-enhancement-language-map-latest.zip')
latest_md.write_text(md, encoding='utf-8')
latest_json.write_text(json_path.read_text(encoding='utf-8'), encoding='utf-8')
latest_csv.write_text(csv_path.read_text(encoding='utf-8'), encoding='utf-8')
with zipfile.ZipFile(latest_zip, 'w', compression=zipfile.ZIP_DEFLATED) as z:
    for p in out_dir.rglob('*'):
        z.write(p, p.relative_to(out_dir.parent))

print(md_path)
print(json_path)
print(csv_path)
print(zip_path)
print(latest_zip)
