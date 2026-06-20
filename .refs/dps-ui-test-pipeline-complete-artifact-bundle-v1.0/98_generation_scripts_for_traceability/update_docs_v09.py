from pathlib import Path

base = Path('/mnt/data')
primary_in = base/'ui-test-pipeline-living-strategy-v0.8.md'
primary_out = base/'ui-test-pipeline-living-strategy-v0.9.md'
dps_in = base/'dps-natural-language-scenario-samples-v0.4.md'
dps_out = base/'dps-natural-language-scenario-samples-v0.5.md'

md = primary_in.read_text()
md = md.replace('**Version:** 0.8', '**Version:** 0.9', 1)
md = md.replace('- **Current version:** 0.8.', '- **Current version:** 0.9.', 1)
md = md.replace(
    '- **Version 0.8 focus:** Replaced YAML/TypeScript-style scope configuration with human-language context fragments. Folder inheritance is now modeled as natural-language scope specs that compile into typed context statements before generated Gherkin/Cucumber/Playwright artifacts are emitted.',
    '- **Version 0.8 focus:** Replaced YAML/TypeScript-style scope configuration with human-language context fragments. Folder inheritance is now modeled as natural-language scope specs that compile into typed context statements before generated Gherkin/Cucumber/Playwright artifacts are emitted.\n- **Version 0.9 focus:** Accepted explicit override language for inherited context and revised the testing philosophy around concrete UI micro-stories. The recommendation now distinguishes user-visible UI behavior from implementation-level DOM mechanics.',
    1,
)
md = md.replace(
    '- [1.6 Human-language context fragments as inheritable configuration](#16-human-language-context-fragments-as-inheritable-configuration)',
    '- [1.6 Human-language context fragments as inheritable configuration](#16-human-language-context-fragments-as-inheritable-configuration)\n- [1.7 Explicit inheritance and concrete UI micro-stories](#17-explicit-inheritance-and-concrete-ui-micro-stories)',
    1,
)
md = md.replace(
    '- [5. Business-level steps versus UI-mechanics steps](#5-business-level-steps-versus-ui-mechanics-steps)',
    '- [5. Business-level steps versus UI-mechanics steps](#5-business-level-steps-versus-ui-mechanics-steps)\n- [5.1 Behavioral UI is not the same as implementation detail](#51-behavioral-ui-is-not-the-same-as-implementation-detail)\n- [5.2 Philosophical drawbacks of UI-micro-story specs](#52-philosophical-drawbacks-of-ui-micro-story-specs)\n- [5.3 Recommended balance: intent spine plus concrete UI leaves](#53-recommended-balance-intent-spine-plus-concrete-ui-leaves)',
    1,
)

section_17 = r'''
### 1.7 Explicit inheritance and concrete UI micro-stories

The inheritance model should prefer explicitness. A child folder or local case should not silently override important inherited context by merely restating a different value. For inherited properties such as persona, environment, authentication mode, safety, and product area, the author-facing language should require approved override phrases.

Recommended override style:

```text
For this folder only, override the inherited persona with DPS read access.
For this case only, use a public visitor instead of a logged-in user.
For this case only, use production read-only mode instead of staging.
```

This makes context changes auditable and prevents a deeply nested case from accidentally escaping a safety boundary.

The second refinement is about the level of detail in actual specs. Earlier versions leaned strongly toward business-level steps such as `When I save the invoice`. That is still useful, but the project goal is UI automation. Specs should be allowed to describe real user interaction with the interface: opening tabs, clicking buttons, filling fields, selecting options, seeing validation, observing notifications, and verifying rows in tables.

The balance is philosophical rather than purely technical:

```text
Good: describe how a user interacts with the product.
Bad: describe how the frontend implementation happens to be built.
```

So this is acceptable:

```gherkin
When I fill the "Base Component Name" field with "Smoke Flat DF"
And I check the "Flat Delivery Fee" option
And I fill the "Delivery Fee" field with "2.50"
And I save the component
Then I see a saved confirmation
And the component "Smoke Flat DF" appears in the Delivery Fee table
```

This is too implementation-coupled:

```gherkin
When I click `.MuiButtonBase-root:nth-child(3)`
And I set `[name="componentName"]` to "Smoke Flat DF"
And I wait for `/api/components` to return 200
Then `.toast-success` has class `visible`
```

The authoring system should therefore support concrete UI micro-stories, but compile them into semantic UI operations that use governed selectors, user-visible labels, and macro-generated assertions.
'''
md = md.replace('\n## 2. Design thesis', '\n' + section_17 + '\n## 2. Design thesis', 1)

md = md.replace(
    '- Domain actions over UI click scripts.',
    '- Domain intent plus concrete, user-visible UI interaction over raw selector scripts.',
    1,
)
md = md.replace(
    '- Build-time source-sugar macros over runtime guessing.',
    '- Build-time source-sugar macros over runtime guessing.\n- Behavioral UI micro-stories over implementation-level DOM mechanics.',
    1,
)

start = md.index('## 5. Business-level steps versus UI-mechanics steps')
end = md.index('## 6. Persona, state, and fixture model')
new_section_5 = r'''## 5. Business-level steps versus UI-mechanics steps

The previous framing was useful but incomplete. It warned against turning specs into long sequences of clicks, but the product goal is UI automation. A UI testing language must let authors describe forms, fields, buttons, validation messages, notifications, tables, filters, dialogs, and visible page state.

The better distinction is not:

```text
business language good
UI language bad
```

The better distinction is:

```text
user-visible interaction good
implementation-coupled mechanics bad
```

A spec can be concrete without testing implementation. If a user sees a field named `Base Component Name`, fills it, presses `Save`, and expects a validation message, that is a product behavior. If the test depends on CSS classes, component library internals, DOM depth, network implementation, or debounce timing, that is implementation coupling.

### 5.1 Behavioral UI is not the same as implementation detail

A behavioral UI step describes the interface contract exposed to users:

```gherkin
When I fill the "Base Component Name" field with "Smoke Flat DF"
And I check the "Flat Delivery Fee" option
And I fill the "Delivery Fee" field with "2.50"
And I press "Save"
Then I see a saved confirmation
And the component "Smoke Flat DF" appears in the Delivery Fee table
```

An implementation detail describes how the frontend happens to be built today:

```gherkin
When I click the third button in the modal footer
And I set the second text input in the form to "Smoke Flat DF"
And I wait 500 milliseconds
Then the element with class "toast-success" is visible
```

The first version can survive internal refactors. The second version breaks when the DOM, CSS framework, component order, or timing changes.

### 5.2 Philosophical drawbacks of UI-micro-story specs

Concrete UI micro-stories are powerful, but they introduce several risks.

| Drawback | Why it matters | Mitigation |
|---|---|---|
| They can freeze the current UX | A valid redesign may break many tests even when the business capability still works. | Separate stable user contracts from incidental layout and sequencing. |
| They can over-assert intermediate state | Tests may fail because a spinner, toast, or modal changed, not because the product is unhealthy. | Assert intermediate UI only when it is part of the user promise or known risk. |
| They can create noisy documentation | Thousands of click/fill steps are hard for humans to read. | Keep a short case goal above concrete steps and group repeated step clusters with macros. |
| They can multiply maintenance | Field labels, button text, and table layout drift over time. | Govern labels through a UI catalog and generate selectors centrally. |
| They can hide business meaning | A sequence of clicks may not explain why the user is doing the task. | Preserve an intent spine: goal, context, action, outcome. |
| They can blur product behavior and implementation | Authors may start asserting CSS classes, hidden DOM attributes, request URLs, or component internals. | Lint forbidden implementation vocabulary and expose semantic alternatives. |

The philosophical risk is that the spec estate becomes a museum of the current UI rather than a living description of product behavior. The philosophical opportunity is that the spec estate becomes a precise, executable description of user effort.

### 5.3 Recommended balance: intent spine plus concrete UI leaves

Use a two-layer shape for authoring:

```text
Case goal / intent spine:
  What user goal is being exercised?
  Which context makes it meaningful?
  What outcome proves success?

Concrete UI leaves:
  Which visible controls does the user operate?
  Which visible feedback confirms the system responded?
  Which table row, notification, validation message, or output changed?
```

Example source-sugar case:

```text
Create a flat delivery fee component.

Open Price Schemes.
Choose Components.
Choose Delivery Fee.
Create a new component.
Fill "Base Component Name" with "Smoke Flat DF".
Check "Flat Delivery Fee".
Fill "Delivery Fee" with "2.50".
Save the component.
Add the comment "Smoke test component" when prompted.
The component "Smoke Flat DF" should appear in the Delivery Fee table.
```

Generated canonical Gherkin can remain explicit:

```gherkin
Scenario: Pricing operator creates a flat delivery fee component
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
  And I add the comment "Smoke test component" when prompted
  Then the component "Smoke Flat DF" appears in the Delivery Fee table
```

The compiler should convert these UI leaves into semantic operations such as:

```json
[
  { "type": "navigation.openArea", "area": "priceSchemes" },
  { "type": "navigation.chooseTab", "tab": "components" },
  { "type": "ui.chooseComponentType", "componentType": "deliveryFee" },
  { "type": "ui.openCreateDialog", "entity": "component" },
  { "type": "form.fill", "field": "Base Component Name", "value": "Smoke Flat DF" },
  { "type": "form.check", "label": "Flat Delivery Fee" },
  { "type": "form.fill", "field": "Delivery Fee", "value": "2.50" },
  { "type": "record.save", "entity": "component" },
  { "type": "comments.addWhenPrompted", "text": "Smoke test component" },
  { "type": "table.assertRowVisible", "table": "Delivery Fee", "text": "Smoke Flat DF" }
]
```

This preserves the user-facing story while still keeping the Playwright layer governed, selector-safe, and refactorable.

### 5.4 Authoring rules of thumb

Preferred:

```text
Click or press controls by their visible name.
Fill fields by their visible label.
Select options by their visible label.
Assert user-visible validation, notification, row, dialog, output, or page state.
Keep each case goal readable before the detailed interaction sequence.
```

Avoid:

```text
CSS selectors, XPath, DOM order, component-library class names, request URLs, internal state names, arbitrary sleeps, or assertions about invisible implementation details.
```

Allowed with caution:

```text
data-testid references, API interception, network assertions, clock control, local storage setup, and backend fixture creation.
```

Those belong in macros, fixtures, routines, and diagnostics, not in business-authored case text.

'''
md = md[:start] + new_section_5 + md[end:]

# tighten explicit override language in 7.5 and 7.6 by inserting after resolved context block phrase
md = md.replace(
    'Parent folders provide defaults; child folders can narrow or override context; local cases can override again. The compiler must make the final effective context visible in diagnostics.',
    'Parent folders provide defaults; child folders can narrow or explicitly override context; local cases can explicitly override again. For safety-sensitive fields, simple restatement should not be enough. The compiler must make the final effective context visible in diagnostics.',
    1,
)
# If exact text does not exist in v0.8, add explicit policy after the 7.5 compile flow.
if '### 7.5.1 Explicit override policy' not in md:
    anchor = '''parse source case
  -> resolve inherited human-language context fragments
  -> compile context statements into typed attributes
  -> merge typed attributes with local case statements
  -> derive scenario ID
  -> normalize behavior sentences
  -> resolve intent tuples with inherited context
  -> expand macros
  -> emit canonical Gherkin, support code, manifest, and execution plan
```'''
    insert = anchor + r'''

#### 7.5.1 Explicit override policy

For inherited properties and meta attributes, prefer explicit override language over implicit restatement.

Good:

```text
For this folder only, override the inherited persona with DPS read access.
For this case only, use production read-only mode instead of staging.
For this case only, use a public visitor instead of a logged-in user.
```

Risky:

```text
Use production.
Use a reader.
This is public.
```

The risky form may be acceptable for low-risk additive context, but not for safety, authentication, persona, environment, destructive behavior, or data mutation. The compiler should classify override attempts and require stronger language for sensitive fields.
'''
    md = md.replace(anchor, insert, 1)

# Append concerns before Appendix B
c_new = r'''

### C-010: Inherited context overrides should be explicit

- **Status:** Integrated.
- **Area:** Authoring API / safety / compiler diagnostics.
- **Concern:** Inheritable properties and metadata should use explicit override wording, rather than silent or accidental restatement. The exact vocabulary can be defined later, but the design should prefer explicitness for safety-sensitive fields.
- **Integrated response:** Added Section 1.7 and Section 7.5.1. Conclusion: require approved override phrases for persona, environment, authentication mode, safety, and destructive/write behavior.

### C-011: Specs may need to describe actual UI interaction more concretely

- **Status:** Integrated.
- **Area:** Testing philosophy / UI authoring model.
- **Concern:** The actual specs should be less abstract and should describe how users interact with the UI: filling forms, triggering validation, seeing notifications, asserting rows appear or disappear from tables, and similar micro-stories. The challenge is to avoid testing frontend implementation details.
- **Integrated response:** Reworked Section 5. Conclusion: support concrete behavioral UI steps, but prohibit implementation-level mechanics. Keep an intent spine above semantic UI leaves.
'''
md = md.replace('\n\n## Appendix B. Open decision register', c_new + '\n\n## Appendix B. Open decision register', 1)

# Append decisions before Appendix C
b_new = r'''

### D-014: Override vocabulary for inherited context

- **Status:** Accepted direction; detailed vocabulary open.
- **Options:** Allow implicit restatement; require explicit override phrases for every inherited value; require explicit override phrases only for sensitive fields.
- **Current leaning:** Require explicit override phrases for sensitive fields such as persona, authentication mode, environment, safety, side effects, and destructive/write behavior. Allow additive low-risk context to accumulate through ordinary statements.

### D-015: UI spec granularity

- **Status:** Proposed.
- **Options:** Prefer only domain-level steps; allow concrete UI micro-stories; allow raw Playwright-like steps in author text.
- **Current leaning:** Allow concrete UI micro-stories that describe user-visible controls and feedback. Do not allow raw selectors, DOM implementation, component-library details, arbitrary sleeps, or hidden internal state in business-authored specs.
'''
md = md.replace('\n\n## Appendix C. Change log', b_new + '\n\n## Appendix C. Change log', 1)

# Add changelog
c_log = r'''

### Version 0.9 - 2026-05-27

Accepted explicit override language as the preferred model for inherited context. Reworked the testing philosophy around UI detail: concrete micro-stories are valid when they describe user-visible behavior, but not when they encode DOM structure, CSS classes, component internals, network implementation, or timing hacks. Added the intent-spine plus concrete-UI-leaves model.
'''
md = md.replace('\n## Appendix D. Reference links', c_log + '\n## Appendix D. Reference links', 1)

# Append glossary terms at end
md += r'''

### Behavioral UI step

A step that describes a visible user interaction or visible user feedback, such as filling a labeled field, pressing a named button, seeing validation text, or verifying a table row.

### Concrete UI leaf

A low-level but user-facing operation inside a larger case goal, such as `fill field`, `select option`, `press button`, `see notification`, or `assert row visible`.

### Intent spine

The small narrative structure that preserves why a case exists: context, user goal, meaningful action, and observable outcome. Concrete UI leaves should hang from this spine rather than replace it.

### Implementation-coupled step

A step that depends on DOM order, CSS class names, component-library internals, raw selectors, network routes, arbitrary waits, or other details that users do not perceive directly.

### Explicit override

A local context statement that intentionally replaces an inherited value using approved language such as `For this case only, override...` or `instead of...`. Explicit overrides are required for safety-sensitive inherited values.
'''

primary_out.write_text(md)

# DPS companion update
md = dps_in.read_text()
md = md.replace('**Version:** 0.4', '**Version:** 0.5', 1)
md = md.replace('**Tracked primary strategy baseline:** `ui-test-pipeline-living-strategy-v0.8`', '**Tracked primary strategy baseline:** `ui-test-pipeline-living-strategy-v0.9`', 1)
md = md.replace(
    '- **Version 0.4 focus:** Context inheritance is now represented by human-language folder fragments, not YAML or TypeScript scope files.',
    '- **Version 0.4 focus:** Context inheritance is now represented by human-language folder fragments, not YAML or TypeScript scope files.\n- **Version 0.5 focus:** Added explicit override language for inherited context and introduced more concrete UI micro-story samples for forms, validation, notifications, tables, and validator output.',
    1,
)
md = md.replace(
    '- [3.7 DPS folder structure as readable context](#37-dps-folder-structure-as-readable-context)',
    '- [3.7 DPS folder structure as readable context](#37-dps-folder-structure-as-readable-context)\n- [3.8 Explicit override fragments](#38-explicit-override-fragments)\n- [3.9 Concrete UI micro-stories](#39-concrete-ui-micro-stories)',
    1,
)
# align relationship version text
md = md.replace('### 0.2 Relationship to `ui-test-pipeline-living-strategy-v0.8`', '### 0.2 Relationship to `ui-test-pipeline-living-strategy-v0.9`', 1)
md = md.replace('| Directory-scoped context inheritance | Version 0.4 replaces machine-oriented scope examples with human-language context fragments. |', '| Directory-scoped context inheritance | Version 0.4 replaces machine-oriented scope examples with human-language context fragments. Version 0.5 requires explicit wording for sensitive overrides. |', 1)
md = md.replace('| Vite plugin build-time compiler | Version 0.3 adds examples where DPS source sugar is compiled into canonical Gherkin, generated plan JSON, and runner metadata. Version 0.4 clarifies that folder-level context is also source sugar. |', '| Vite plugin build-time compiler | Version 0.3 adds examples where DPS source sugar is compiled into canonical Gherkin, generated plan JSON, and runner metadata. Version 0.4 clarifies that folder-level context is also source sugar. Version 0.5 adds concrete UI micro-stories that still compile into semantic operations. |', 1)

section_38_39 = r'''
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
'''
md = md.replace('\n\n## 4. Detailed scenario samples', '\n' + section_38_39 + '\n\n## 4. Detailed scenario samples', 1)

new_samples = r'''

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
'''
md = md.replace('\n## 5. Compact scenario backlog', new_samples + '\n## 5. Compact scenario backlog', 1)

# Add backlog items before table end by appending rows before Appendix A anchor, actually inside table after B-015.
md = md.replace('| B-015 | Add or update a comment on an assignment and find it through search. | `comments.updateAndSearch.assignment` | DPS comments pages. |',
                '| B-015 | Add or update a comment on an assignment and find it through search. | `comments.updateAndSearch.assignment` | DPS comments pages. |\n| B-016 | Show validation when a component threshold interval is incomplete. | `component.validation.incompleteInterval` | Component interval forms. |\n| B-017 | Remove a filter and verify vendor rows reload. | `validate.vendors.removeFilter` | Validate Vendors filter behavior. |\n| B-018 | Delete a test-created component and verify its row disappears. | `component.delete.rowDisappears` | Component listing actions, requires cleanup-safe fixture. |', 1)

# Update concern table rows
md = md.replace('| SC-008 | DPS inherited context should use human-language fragments, not YAML or TypeScript. | Integrated | Version 0.4 replaces `_scope.yml` examples with human-language context-fragment examples and updates source-to-generated sketches. |',
                '| SC-008 | DPS inherited context should use human-language fragments, not YAML or TypeScript. | Integrated | Version 0.4 replaces `_scope.yml` examples with human-language context-fragment examples and updates source-to-generated sketches. |\n| SC-009 | Inherited context overrides should be explicit. | Integrated | Version 0.5 adds explicit override fragment examples. |\n| SC-010 | DPS samples should include concrete UI micro-stories. | Integrated | Version 0.5 adds form validation, table row, details menu, and Validator output examples. |', 1)

md = md.replace('\n## Appendix B. Open questions', r'''

### SC-009: DPS inherited context overrides should be explicit

- **Status:** Integrated.
- **Concern:** DPS folder fragments should require explicit override wording when changing sensitive inherited values such as persona, environment, authentication, write/read mode, and safety.
- **Integrated response:** Added Section 3.8 and updated examples to show `instead of` and `For this case only` phrasing.

### SC-010: DPS samples should include concrete UI micro-stories

- **Status:** Integrated.
- **Concern:** The samples should not be only high-level domain stories. They should also describe actual UI interaction: form fields, validation, notifications, tables, row details, and Validator outputs.
- **Integrated response:** Added Section 3.9 and samples S-013 through S-016.

## Appendix B. Open questions''', 1)

md = md.replace('9. Which metadata fields should be impossible to remove once inherited, such as production safety or destructive side effects?',
                '9. Which metadata fields should be impossible to remove once inherited, such as production safety or destructive side effects?\n10. What is the allowed DPS micro-step vocabulary for fields, buttons, tabs, tables, notifications, validation messages, and dialogs?\n11. Which assertions should be considered user-visible product behavior versus implementation detail?', 1)

# Change log row 0.5
md = md.replace('| 0.4 | 2026-05-27 | Adopted the primary strategy v0.8 context-fragment refinement. Replaced YAML-style scope examples with human-language folder fragments and updated generated plan sketches. |',
                '| 0.4 | 2026-05-27 | Adopted the primary strategy v0.8 context-fragment refinement. Replaced YAML-style scope examples with human-language folder fragments and updated generated plan sketches. |\n| 0.5 | 2026-05-27 | Adopted primary strategy v0.9. Added explicit override examples and concrete UI micro-story scenarios for required-field validation, saved row visibility, vendor table details, and DPS Validator output. |', 1)

# append source page map row updates if table exists
md = md.replace('| Validate - Vendors and DPS Validator | 218-224 | Vendor filter and Validator output samples. |' if '| Validate - Vendors and DPS Validator | 218-224 | Vendor filter and Validator output samples. |' in md else '| Validate and DPS Validator | 218-224 | Vendor filtering and pricing output samples. |', '| Validate - Vendors and DPS Validator | 218-224 | Vendor filtering, row details, and Validator output micro-stories. |')
# If no matching row, append before end.
if 'Vendor filtering, row details, and Validator output micro-stories' not in md:
    md = md.replace('| DPS comments | 21-22 | Comment update/search backlog sample. |', '| DPS comments | 21-22 | Comment update/search backlog sample and saved-comment prompt assertions. |', 1)
    md = md.replace('| Components and Create New Component | 39-40 | Shared component creation macro. |', '| Components and Create New Component | 39-40 | Shared component creation macro and table-row micro-story. |', 1)

# add note after v0.3/0.4 paragraph
md = md.replace('Version 0.4 then adopted the primary strategy v0.8 refinement that inherited folder context is authored as readable fragments rather than YAML or TypeScript scope files.',
                'Version 0.4 then adopted the primary strategy v0.8 refinement that inherited folder context is authored as readable fragments rather than YAML or TypeScript scope files. Version 0.5 adopts the primary strategy v0.9 refinement: explicit override language and concrete behavioral UI micro-stories.', 1)

dps_out.write_text(md)
print('wrote', primary_out, dps_out)
