from pathlib import Path
import json, re, collections, datetime, textwrap

base = Path('/mnt/data/dps-human-written-spec-samples-v0.2')
manifest_path = base/'manifest.json'
manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
case_count = len(list(base.rglob('*.case.md')))
context_count = len(list(base.rglob('*.context.md')))
runtime_count = sum(1 for e in manifest.get('entries', []) if e.get('runtimeCandidate'))
selected_count = manifest.get('selectedSlideCount', case_count+context_count)

verb_families = [
  {
    'family': 'Context / inheritance',
    'canonical': ['start from', 'use', 'for this folder only', 'for this case only', 'override', 'do not'],
    'examples': ['Use staging and an active Global Entity.', 'For this case only, use production.', 'Do not mutate application data.'],
    'intent': 'context.set / context.override / safety.guard',
    'gherkin': 'Given I use <environment> / Given I am a <persona> / Given mutation is <policy>'
  },
  {
    'family': 'Navigation',
    'canonical': ['open', 'go to', 'access'],
    'examples': ['Open "Price Schemes".', 'Open the DH Ops Portal.', 'Go to the Validate tab.'],
    'intent': 'navigation.open(surface|tab|page)',
    'gherkin': 'When I open the <surface> tab/page'
  },
  {
    'family': 'Choice / selection',
    'canonical': ['choose', 'select', 'pick'],
    'examples': ['Choose "Delivery Fee".', 'Select the Country dropdown.', 'Select an AB Test.'],
    'intent': 'selection.choose(option, control?)',
    'gherkin': 'When I choose <option> from <control>'
  },
  {
    'family': 'Button / command activation',
    'canonical': ['press', 'click', 'continue', 'request'],
    'examples': ['Press "Dynamic Pricing Service Dashboard".', 'Click "Continue to review".', 'Request access.'],
    'intent': 'command.invoke(button|link|menuItem)',
    'gherkin': 'When I press <buttonName>'
  },
  {
    'family': 'Text and numeric input',
    'canonical': ['fill', 'input', 'enter', 'write'],
    'examples': ['Fill "Base Component Name" with a unique value.', 'Enter a vendor code.', 'Write a short reason for the change.'],
    'intent': 'field.fill(field, value)',
    'gherkin': 'When I fill <fieldName> with <value>'
  },
  {
    'family': 'Configuration / value setting',
    'canonical': ['set', 'configure', 'define', 'adjust'],
    'examples': ['Set Drive Distance range.', 'Configure the Campaign customer attributes condition.', 'Define an Experiment Hypothesis.'],
    'intent': 'config.set(entity, property, value)',
    'gherkin': 'When I set <property> to <value>'
  },
  {
    'family': 'Boolean controls',
    'canonical': ['check', 'uncheck', 'tick', 'untick', 'toggle', 'activate', 'enable', 'disable'],
    'examples': ['Check the Flat Delivery Fee box.', 'Toggle unequal traffic split.', 'Activate Experiment ON.'],
    'intent': 'boolean.set(control, state)',
    'gherkin': 'When I turn <control> on/off'
  },
  {
    'family': 'Collection editing',
    'canonical': ['add', 'remove', 'create', 'delete'],
    'examples': ['Add More Intervals.', 'Remove an unwanted range.', 'Create a new component.'],
    'intent': 'collection.add/remove(kind)',
    'gherkin': 'When I add/remove a <rowKind>'
  },
  {
    'family': 'Persistence / cancellation',
    'canonical': ['save', 'cancel', 'submit', 'review'],
    'examples': ['Save the component configuration.', 'Cancel to drop the configuration.', 'Review your access request.'],
    'intent': 'record.save / record.cancel / workflow.review',
    'gherkin': 'When I save <entity>'
  },
  {
    'family': 'Search / filter',
    'canonical': ['search', 'filter', 'find'],
    'examples': ['Search for the comment text.', 'Filter Vendors in the Validate tab.', 'Add Filter.'],
    'intent': 'table.filter / search.query',
    'gherkin': 'When I filter <table> by <filterType> with <value>'
  },
  {
    'family': 'File handling',
    'canonical': ['download', 'choose file', 'upload', 'import'],
    'examples': ['Download Template.', 'Choose CSV File.', 'Upload CSV File.', 'Import ASA as target groups.'],
    'intent': 'file.download/upload/import(kind)',
    'gherkin': 'When I upload <fileKind> from <path>'
  },
  {
    'family': 'Priority ordering',
    'canonical': ['edit priority', 'reorder', 'drag', 'move'],
    'examples': ['Open Edit Priority.', 'Drag the assignment to a new priority position.', 'Reorder Campaign priority.'],
    'intent': 'priority.reorder(entity, from, to)',
    'gherkin': 'When I move <record> to priority <position>'
  },
  {
    'family': 'Validation / simulation',
    'canonical': ['validate', 'run', 'calculate', 'simulate', 'inspect'],
    'examples': ['Open DPS Validator.', 'Add Customer, Subscription and Order Details.', 'Inspect DPS Validator output.'],
    'intent': 'validator.run(inputs) / validator.inspect(output)',
    'gherkin': 'When I run the DPS Validator with <inputSet>'
  },
  {
    'family': 'Assertions / expectations',
    'canonical': ['see', 'should appear', 'should contain', 'is visible', 'appears', 'matches'],
    'examples': ['The save-comment prompt should appear.', 'The table should contain the created record.', 'Fee Details are visible.'],
    'intent': 'assert.visible / assert.tableContains / assert.valueMatches',
    'gherkin': 'Then I should see <thing> / Then <table> should contain <row>'
  }
]

product_areas = [
  ['access', 'Ops Portal access, DPS dashboard launch, country and Global Entity selection'],
  ['comments', 'save-comment prompt, listing tooltip, configuration-page comment'],
  ['price-schemes.components', 'component creation and configuration'],
  ['assignments.automatic-assignment', 'ASA creation, conditions, recurrence, priority'],
  ['assignments.component-overrides', 'override rules and priority'],
  ['assignments.subscriptions', 'subscription rule creation and priority'],
  ['assignments.campaigns', 'campaign creation, customer attributes, priority'],
  ['assignments.experiments', 'standard, incentive, subscriber, switchback, MAB, partial experiments'],
  ['validate.vendors', 'vendor filtering and vendor/scheme/component detail inspection'],
  ['validate.validator', 'customer/order inputs and pricing output inspection'],
  ['validate.co-funding', 'HS basket-value co-funding CSV upload'],
  ['external.access-request', 'Service Desk access-request flow; usually non-runtime']
]

component_types = [
  ['Delivery Fee', 'distance-based, flat'],
  ['Minimum Order Value', 'flat, drive distance/time, fleet delay, flat SBF, distance-based SBF'],
  ['Fleet Delay Fee', 'percentage, absolute'],
  ['Basket Value', 'basket value ranges and delivery-fee surcharge/discount'],
  ['Service Fee', 'absolute, percentage with min/max caps'],
  ['Priority Fee', 'percentage of DBDF plus Fleet Delay, with optional caps'],
  ['Saver Fee', 'percentage of DBDF with optional caps'],
  ['Bad Weather Surcharge', 'component and override workflows'],
  ['Long Distance Fee', 'component workflow'],
  ['Payment Method Fee', 'component and override workflows'],
  ['Logistics Fee', 'absolute, percentage with optional caps']
]

interaction_types = [
  ['Tab/page navigation', 'Open tab/page/menu by visible label', 'open "Price Schemes"; open "Validate"'],
  ['Modal/dialog/drawer workflow', 'Create forms, save-comment prompts, editors', 'create a component; save-comment prompt appears'],
  ['Form filling', 'Fill text/number/date/time fields', 'fill Base Component Name; set Start Time'],
  ['Dropdown/combobox selection', 'Select country, GEID, component type, AB Test, objective, HVA', 'select Global Entity ID; choose Delivery Fee'],
  ['Checkbox/toggle/radio', 'Boolean controls and mode choices', 'check Flat Delivery Fee; toggle Activate Experiment ON'],
  ['Dynamic rows/intervals', 'Add/remove interval rows and fill ranges', 'add interval; set thresholds; remove range'],
  ['Tables/listing pages', 'Assert rows, inspect tooltips, open actions menu', 'table contains record; hover comment tooltip'],
  ['Search/filter', 'Search comments, add vendor filters, filter tables', 'filter Vendors by Vendor ID'],
  ['Priority editor', 'Drag/move items to define priority', 'move ASA to priority 1'],
  ['File upload/download', 'Templates and CSV uploads', 'download template; choose CSV file; upload CSV file'],
  ['Validator input/output', 'Simulate real pricing scenario and inspect output', 'fill longitude/latitude, vendor, basket value; inspect Fee Details'],
  ['Access request wizard', 'External Service Desk flow', 'select application, namespace, permission, review request']
]

parameter_types = [
  ['environment', 'production | staging'],
  ['persona', 'dps-read | dps-write | public visitor | logged-in Ops Portal user'],
  ['productArea', 'access | price-schemes | assignments | validate | comments | external'],
  ['surface', 'DPS Dashboard | Ops Portal | Price Schemes | Components | Validate | Vendors | Validator'],
  ['componentType', 'Delivery Fee | Minimum Order Value | Fleet Delay | Basket Value | Service Fee | Priority Fee | Saver Fee | Bad Weather Surcharge | Long Distance Fee | Payment Method Fee | Logistics Fee'],
  ['assignmentType', 'Automatic Assignment | Component Override | Subscription | Campaign | Experiment'],
  ['experimentType', 'Standard | Incentive | Subscriber | Switchback | Multi-Armed Bandit | Partial'],
  ['fieldName', 'visible field label from per-surface UI catalog'],
  ['buttonName', 'visible button/link/menu item label'],
  ['filterType', 'Vendor ID | Chain ID | Activation Date | Zone ID | Vertical Type | AB Test | Tags | Marketing Tag | Delivery Type | Customer Type'],
  ['amount', 'numeric money/fee value with decimal support'],
  ['percentage', 'numeric percentage value'],
  ['timeValue', 'HH:mm or locale-specific time value'],
  ['dateValue', 'YYYY-MM-DD or controlled date alias'],
  ['uniqueText', 'generated unique test value seeded by case id'],
  ['rowRef', 'table row identity, usually the generated name or ID'],
  ['fileKind', 'CSV template | basket-value co-funding CSV'],
  ['outputSection', 'Fee Details | Assignments | JSON | error message | validation summary']
]

macro_families = [
  ['context.logged.dps', 'Resolve logged-in/staging/GEID context inherited from folders.'],
  ['navigation.openDpsDashboard', 'Open Ops Portal, launch DPS Dashboard, verify dashboard visible.'],
  ['context.selectGlobalEntity', 'Choose country and GEID, then validate selected context.'],
  ['component.openCreateForm', 'Open Price Schemes > Components > component type > Create New Component.'],
  ['component.configure.<type>', 'Specialized component setup for DF, MOV, Fleet Delay, Service Fee, etc.'],
  ['record.saveWithComment', 'Save record, handle optional comment prompt, assert saved state.'],
  ['table.assertRecordVisible', 'Locate created/updated record in a listing table.'],
  ['assignment.openCreateFlow', 'Open ASA/subscription/campaign/experiment/override creation flow.'],
  ['assignment.configureFilters', 'Add vendor group filters and condition parameters.'],
  ['priority.reorder', 'Open priority editor and move a record to a target position.'],
  ['experiment.configureVariants', 'Configure variants, target groups, traffic split, rounding logic.'],
  ['validator.runScenario', 'Fill Validator customer/order/subscription inputs and calculate output.'],
  ['validator.inspectOutput', 'Assert fee details, assignment IDs, component links, JSON visibility.'],
  ['coFunding.uploadCsv', 'Download template, choose CSV, upload, assert upload result.']
]

# Language-catalog JSON seed.
catalog = {
  'version': '0.1',
  'purpose': 'Seed vocabulary and compiler map for DPS human-written UI specs.',
  'sourceCorpus': {
    'manual': 'DPS User Manual (1).pdf',
    'samplePackage': 'dps-human-written-spec-samples-v0.2',
    'selectedSlideCount': selected_count,
    'caseCount': case_count,
    'contextCount': context_count,
    'runtimeCandidateCount': runtime_count,
    'baselineStrategyDocument': 'ui-test-pipeline-living-strategy-v0.9'
  },
  'verbFamilies': verb_families,
  'taxonomies': {
    'productAreas': product_areas,
    'componentTypes': component_types,
    'interactionTypes': interaction_types,
    'parameterTypes': parameter_types
  },
  'macroFamilies': macro_families,
  'coverageEstimate': {
    'coreGrammarPatterns': '25-35',
    'customParameterTypes': '20-30',
    'domainMacros': '25-40',
    'genericCucumberStepDefinitions': '15-25',
    'expectedCoverageOfCurrentSamples': 'roughly 75-85% with generic grammar + catalog; remaining 15-25% needs specialized macros or validations',
    'confidence': 'directional estimate based on current generated sample corpus, not an implementation benchmark'
  }
}
json_path = Path('/mnt/data/dps-gherkin-enhancement-language-map-v0.1.json')
json_path.write_text(json.dumps(catalog, indent=2, ensure_ascii=False))

# Markdown doc
now = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d %H:%M UTC')

def md_table(headers, rows):
    def esc(x): return str(x).replace('|', '/').replace('\n', '<br>')
    out = ['| ' + ' | '.join(headers) + ' |', '| ' + ' | '.join(['---']*len(headers)) + ' |']
    for row in rows:
        out.append('| ' + ' | '.join(esc(c) for c in row) + ' |')
    return '\n'.join(out)

lines = []
lines.append('# DPS Gherkin Enhancement Language Map v0.1')
lines.append('')
lines.append(f'Generated: {now}')
lines.append('')
lines.append('Baseline inputs:')
lines.append('')
lines.append('- Primary strategy baseline: `ui-test-pipeline-living-strategy-v0.9`.')
lines.append('- Scenario/sample baseline: `dps-natural-language-scenario-samples-v0.6`.')
lines.append('- Stakeholder source-spec corpus: `dps-human-written-spec-samples-v0.2`.')
lines.append('- Business/manual source: `DPS User Manual (1).pdf`.')
lines.append('')
lines.append('This document maps the controlled language needed to describe the current DPS stakeholder-facing sample specs. It is intentionally shaped for a Vite plugin that parses human-language folder context fragments and case files, resolves inherited metadata, expands build-time macros, and emits canonical Gherkin/Cucumber/Playwright artifacts.')
lines.append('')
lines.append('## 1. Executive summary')
lines.append('')
lines.append('The DPS manual and generated sample corpus show a highly repetitive UI language. Most author-written stories can be described with a small controlled vocabulary: navigation, selection, field input, boolean controls, dynamic interval rows, file upload/download, search/filter, save/comment prompts, table assertions, priority reordering, and validator output inspection.')
lines.append('')
lines.append('The important architectural conclusion is that the Gherkin enhancement should not be a fork of Gherkin. It should be a build-time source language compiled by the Vite plugin into ordinary Gherkin and Cucumber-JS support code. The human source can be concise and UI-facing, while the generated artifacts can be verbose, canonical, tag-rich, and deterministic.')
lines.append('')
lines.append('Estimated shape of the enhancement:')
lines.append('')
lines.append('- **25-35 generic source grammar patterns** should cover the majority of human-written action lines.')
lines.append('- **20-30 custom parameter types** should cover most domain nouns and values.')
lines.append('- **25-40 domain macros** should cover repeated DPS workflows such as opening component forms, saving with comments, configuring intervals, reordering priority, uploading CSV files, and using the Validator.')
lines.append('- **15-25 generic Cucumber step definitions** can be generated or shared if the plugin emits canonical Gherkin instead of one-off step text.')
lines.append('- A rough, non-benchmark estimate is that **75-85% of the current sample corpus** can be handled by generic grammar plus catalogs, while the remaining **15-25%** requires specialized macros, validation rules, or domain-specific handlers.')
lines.append('')
lines.append('## 2. Corpus summary')
lines.append('')
lines.append(md_table(['Item', 'Count / value'], [
    ['Selected slide-based files', selected_count],
    ['Human-written case samples', case_count],
    ['Context/vocabulary samples', context_count],
    ['Runtime-candidate cases', runtime_count],
    ['Manual source', 'DPS User Manual (1).pdf'],
    ['Recommended generated target', 'Canonical Gherkin + Cucumber support + Playwright execution plans']
]))
lines.append('')
lines.append('## 3. Proposed source-language statement types')
lines.append('')
lines.append(md_table(['Statement type', 'Purpose', 'Example', 'Compiler output'], [
    ['Context statement', 'Inherited metadata and runtime assumptions', 'Use staging and an active Global Entity.', 'context.set(environment=staging, geid=active)'],
    ['Override statement', 'Explicitly change inherited metadata', 'For this case only, use production.', 'context.override(environment=production)'],
    ['UI action statement', 'Describe a visible user action', 'Fill "Base Component Name" with a unique value.', 'action.fill(field=Base Component Name, value=unique)'],
    ['Domain action statement', 'Describe a product-level action that expands to UI leaves', 'Create a flat Delivery Fee component.', 'macro.component.create(type=delivery-fee, mode=flat)'],
    ['Optional branch', 'Handle optional prompts or conditional UI', 'When the save-comment prompt appears, write a short reason.', 'branch.ifVisible(prompt=save-comment)'],
    ['Expectation statement', 'Describe visible outcome', 'The Delivery Fee table should contain the unique component name.', 'assert.tableContains(table=Delivery Fee, row=uniqueComponentName)'],
    ['Data block', 'Describe repeated ranges/rows', 'Set Drive Distance thresholds: table...', 'collection.setRows(kind=distanceThresholds, rows=...)']
]))
lines.append('')
lines.append('## 4. Verb family map')
lines.append('')
lines.append(md_table(['Family', 'Canonical verbs / phrases', 'Example source language', 'Intent family', 'Generated Gherkin shape'], [[
    f['family'], ', '.join(f['canonical']), '<br>'.join(f['examples']), f['intent'], f['gherkin']
] for f in verb_families]))
lines.append('')
lines.append('## 5. Domain taxonomy')
lines.append('')
lines.append('### 5.1 Product-area taxonomy')
lines.append('')
lines.append(md_table(['Taxonomy key', 'Meaning'], product_areas))
lines.append('')
lines.append('### 5.2 Component taxonomy')
lines.append('')
lines.append(md_table(['Component type', 'Modes / variations to support'], component_types))
lines.append('')
lines.append('### 5.3 Assignment and experiment taxonomy')
lines.append('')
lines.append(md_table(['Entity family', 'Examples / notes'], [
    ['Automatic Assignment / ASA', 'associate vendors with pricing schemes; conditions include vertical, location, time, HVA, daily/weekly recurrence'],
    ['Component Override', 'override selected component configuration for vendors or country-level context; supports priority'],
    ['Subscription', 'subscription rule creation, benefits, funding, priority, conditions'],
    ['Campaign', 'campaign rule creation, incentive setup, customer attributes, priority'],
    ['Experiment', 'standard, incentive, subscriber, switchback, multi-armed bandit, partial, concurrent'],
    ['Vendor filter', 'AB Test, Activation Date, Chain ID, Chain Name, Customer Types, Delivery Types, Key Account, Marketing Tag, Name, Tags, Vendor IDs, Vertical Type, Zone IDs, Zone Names'],
    ['Conditions', 'HVA, customer attributes, location, time recurrence, date/time windows, order count, days since order, subscriber state'],
    ['Priority', 'edit priority, move/reorder, assert new order'],
]))
lines.append('')
lines.append('## 6. Interaction type catalog')
lines.append('')
lines.append(md_table(['Interaction type', 'Description', 'Representative language'], interaction_types))
lines.append('')
lines.append('## 7. Recommended custom parameter types')
lines.append('')
lines.append(md_table(['Parameter type', 'Allowed values / resolver source'], parameter_types))
lines.append('')
lines.append('## 8. Gherkin enhancement model')
lines.append('')
lines.append('The author source should stay human-oriented and not carry long tags or raw selectors. The Vite plugin should compile source text into an intermediate intent model, then into generated Gherkin. The generated Gherkin can be verbose because it is not the primary authoring surface.')
lines.append('')
lines.append('### 8.1 Human source example')
lines.append('')
lines.append('```text')
lines.append('Create a flat Delivery Fee component.')
lines.append('')
lines.append('Start from the DPS Dashboard with a logged-in user.')
lines.append('Use staging and an active Global Entity unless this case explicitly says otherwise.')
lines.append('Open "Price Schemes".')
lines.append('Open "Components".')
lines.append('Choose "Delivery Fee".')
lines.append('Fill "Base Component Name" with a unique value like "Sample flat Delivery Fee".')
lines.append('Check the Flat Delivery Fee box.')
lines.append('Fill "Delivery Fee" with a valid amount like "2.50".')
lines.append('Save the component configuration.')
lines.append('When the save-comment prompt appears, write a short reason for the change.')
lines.append('Save the comment prompt.')
lines.append('')
lines.append('A save confirmation appears.')
lines.append('The Delivery Fee table contains the unique component name.')
lines.append('```')
lines.append('')
lines.append('### 8.2 Intermediate intent model')
lines.append('')
lines.append('```json')
lines.append(json.dumps({
  'caseId': 'dps.price-schemes.components.delivery-fee.flat.create',
  'context': {'auth': 'logged', 'environment': 'staging', 'geid': 'active', 'persona': 'dps-write'},
  'intent': [
    {'type': 'navigation.open', 'surface': 'Price Schemes'},
    {'type': 'navigation.open', 'surface': 'Components'},
    {'type': 'selection.choose', 'entity': 'componentType', 'value': 'Delivery Fee'},
    {'type': 'field.fill', 'field': 'Base Component Name', 'value': {'kind': 'uniqueText', 'like': 'Sample flat Delivery Fee'}},
    {'type': 'boolean.set', 'control': 'Flat Delivery Fee', 'state': True},
    {'type': 'field.fill', 'field': 'Delivery Fee', 'value': '2.50'},
    {'type': 'record.saveWithComment', 'comment': {'kind': 'generatedReason'}},
    {'type': 'assert.notification', 'name': 'save confirmation'},
    {'type': 'assert.tableContains', 'table': 'Delivery Fee', 'row': {'ref': 'unique component name'}}
  ]
}, indent=2))
lines.append('```')
lines.append('')
lines.append('### 8.3 Generated Gherkin shape')
lines.append('')
lines.append('```gherkin')
lines.append('@generated')
lines.append('@area.price-schemes.components')
lines.append('@component.delivery-fee')
lines.append('@mode.flat')
lines.append('@persona.dps-write')
lines.append('@env.staging')
lines.append('Feature: Delivery Fee components')
lines.append('')
lines.append('  Background:')
lines.append('    Given I am a logged-in DPS write user')
lines.append('    And I use staging')
lines.append('    And I select an active Global Entity')
lines.append('')
lines.append('  Scenario: Create a flat Delivery Fee component')
lines.append('    When I open the "Price Schemes" surface')
lines.append('    And I open the "Components" surface')
lines.append('    And I choose the "Delivery Fee" component type')
lines.append('    And I fill the "Base Component Name" field with a unique value like "Sample flat Delivery Fee"')
lines.append('    And I turn the "Flat Delivery Fee" checkbox on')
lines.append('    And I fill the "Delivery Fee" field with "2.50"')
lines.append('    And I save the component configuration with a generated comment')
lines.append('    Then I should see a save confirmation')
lines.append('    And the "Delivery Fee" table should contain the unique component name')
lines.append('```')
lines.append('')
lines.append('## 9. Macro catalog seed')
lines.append('')
lines.append(md_table(['Macro family', 'Responsibility'], macro_families))
lines.append('')
lines.append('## 10. Resolver and compiler architecture')
lines.append('')
lines.append('```text')
lines.append('source folder traversal')
lines.append('  -> collect human-language context fragments')
lines.append('  -> parse case files into statement AST')
lines.append('  -> normalize verbs, nouns, synonyms, and visible labels')
lines.append('  -> resolve inherited context and explicit overrides')
lines.append('  -> map statements to typed intent tuples')
lines.append('  -> validate against domain catalog and UI catalog')
lines.append('  -> expand macros into execution-plan nodes')
lines.append('  -> emit generated Gherkin, Cucumber support, Playwright plans, and diagnostics')
lines.append('```')
lines.append('')
lines.append('### 10.1 Resolver precedence')
lines.append('')
lines.append('```text')
lines.append('1. Explicit local override in the current case')
lines.append('2. Explicit folder-level context fragment')
lines.append('3. Parent folder context fragments, nearest first')
lines.append('4. Project defaults')
lines.append('5. Compiler error if required context remains ambiguous')
lines.append('```')
lines.append('')
lines.append('### 10.2 Selector resolution rule')
lines.append('')
lines.append('Source specs should mention visible UI concepts, not selectors. The compiler should resolve visible labels through a UI catalog scoped by surface, component type, and entity. For example, `Fill "Delivery Fee"` inside `Delivery Fee / flat` can resolve differently from the same label inside another surface if necessary.')
lines.append('')
lines.append('## 11. Implementation estimate')
lines.append('')
lines.append(md_table(['Layer', 'Estimated size', 'Notes'], [
    ['Core grammar', '25-35 patterns', 'Imperative action lines, expectations, context and override lines, optional branches, simple data blocks.'],
    ['Custom parameter types', '20-30 types', 'Environment, persona, surface, component type, assignment type, experiment type, field, filter, amount, date/time, unique text, row ref.'],
    ['Domain macro families', '25-40 macros', 'Most macros are repeated DPS workflows, not one macro per slide.'],
    ['UI catalog entries', '50-100 initial entries', 'Visible labels, roles, tabs, dialogs, fields, buttons, tables, output sections.'],
    ['Generated step definitions', '15-25 generic definitions', 'If the plugin canonicalizes source statements before emitting Gherkin.'],
    ['Specialized handlers', '10-20 initial handlers', 'CSV upload, priority drag/drop, validator output, experiment variants, recurrence, customer attributes.']
]))
lines.append('')
lines.append('### 11.1 Suggested delivery phases')
lines.append('')
lines.append(md_table(['Phase', 'Scope', 'Expected payoff'], [
    ['MVP', 'Context fragments, navigation, fill/set/select/check/save, comments, table-visible assertions, component creation for main component types.', 'Demonstrates the human-friendly API and covers many component workflow samples.'],
    ['Phase 2', 'Dynamic intervals/ranges, vendor filters, priority editor, assignment flows, generated data tables.', 'Covers ASA, overrides, subscriptions, campaigns, and many experiment setup screens.'],
    ['Phase 3', 'Validator, CSV upload, experiment variant/traffic split, customer attributes, error/validation assertions.', 'Covers the more specialized flows and turns the DSL into a real health-check authoring surface.'],
    ['Phase 4', 'Linting, duplicate detection, ambiguity resolution, preview diagnostics, source-to-Gherkin traceability.', 'Makes it safe for non-technical stakeholders to author specs at scale.']
]))
lines.append('')
lines.append('## 12. What should be rejected by the language')
lines.append('')
lines.append('```text')
lines.append('Reject raw CSS, XPath, DOM class names, component internals, network calls, arbitrary sleeps, hidden database setup, and unscoped ambiguous labels.')
lines.append('Reject: Click ".MuiButton-root:nth-child(3)".')
lines.append('Accept: Press "Save" in the Delivery Fee component editor.')
lines.append('Reject: Wait 500 milliseconds.')
lines.append('Accept: The save-comment prompt should appear.')
lines.append('Reject: Assert the toast has class "success".')
lines.append('Accept: A save confirmation appears.')
lines.append('```')
lines.append('')
lines.append('## 13. Open questions')
lines.append('')
lines.append('- Should `click` be accepted as a synonym but normalized to `press`, or should the authoring style prefer `press` for buttons and `open` for navigation?')
lines.append('- Should generated Gherkin include all inherited context as `Background` steps, or should it include only runtime-relevant context while placing the rest in tags/annotations?')
lines.append('- Should table and interval data be written as natural-language lines first, or should the source language allow lightweight Markdown tables for thresholds and variants?')
lines.append('- How strict should the compiler be when the same visible label exists on more than one active surface?')
lines.append('- Should the first implementation target Cucumber-JS as runner, or should the Vite plugin generate Playwright Test files that embed Gherkin-compatible reports?')
lines.append('')
lines.append('## 14. Next artifact to produce')
lines.append('')
lines.append('The next practical artifact should be a real `language-catalog.json` used by the Vite plugin. The JSON generated with this document is a seed, not a final schema. The plugin can use it to validate source statements, drive autocomplete, show diagnostics, and generate canonical Gherkin.')
lines.append('')
md_path = Path('/mnt/data/dps-gherkin-enhancement-language-map-v0.1.md')
md_path.write_text('\n'.join(str(x) for x in lines))
print(md_path)
print(json_path)
