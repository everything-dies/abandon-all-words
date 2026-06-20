# POC Acceptance Tests

Use this as the validation checklist for the proof of concept.

## A. Compiler acceptance tests

### A-001: Deep file traversal

Given this tree:

```text
specs/logged/_context.spec.md
specs/logged/dps/_context.spec.md
specs/logged/dps/price-schemes/_context.spec.md
specs/logged/dps/price-schemes/components/_context.spec.md
specs/logged/dps/price-schemes/components/delivery-fee/_context.spec.md
specs/logged/dps/price-schemes/components/delivery-fee/create-flat.case.md
```

When the compiler runs,
then it should discover all five context fragments and the case file.

Expected:

```json
{
  "case": "create-flat.case.md",
  "contextChainLength": 5
}
```

### A-002: Inherited context resolution

Given ancestor context says:

```text
All cases under this folder start as a logged-in user.
Use the staging environment unless a child folder says otherwise.
Use a DPS write persona.
```

When a nested case is compiled,
then resolved context includes:

```json
{
  "auth.state": "logged-in",
  "environment": "staging",
  "persona": "dps-write"
}
```

### A-003: Explicit override succeeds

Given parent context says:

```text
All cases under this folder start as a logged-in user.
```

And child context says:

```text
For this folder only, use a public visitor instead of a logged-in user.
```

Then resolved context includes:

```json
{
  "auth.state": "public"
}
```

And diagnostics are empty.

### A-004: Silent override fails

Given parent context says:

```text
All cases under this folder start as a logged-in user.
```

And child context says:

```text
Use a public visitor.
```

Then compilation fails with:

```json
{
  "code": "HS020",
  "severity": "error"
}
```

### A-005: Concrete UI interaction compiles

Given case line:

```text
Fill "Base Component Name" with "Smoke Flat DF".
```

Then compiler emits:

```json
{
  "kind": "interaction",
  "verb": "fill",
  "target": "Base Component Name",
  "value": "Smoke Flat DF"
}
```

### A-006: Unique alias compiles

Given case line:

```text
Fill "Base Component Name" with a unique value like "Smoke Flat DF".
```

Then compiler emits an intent with:

```json
{
  "verb": "fillUnique",
  "target": "Base Component Name",
  "value": "Smoke Flat DF",
  "modifiers": {
    "alias": "componentName"
  }
}
```

### A-007: Raw selector is rejected

Given case line:

```text
Click ".MuiButtonBase-root:nth-child(3)".
```

Then compiler emits diagnostic:

```json
{
  "code": "HS100",
  "severity": "error"
}
```

### A-008: Macro expansion is visible

Given case title:

```text
Create a flat Delivery Fee component.
```

Then plan JSON includes macro trace:

```json
{
  "macro": "component.deliveryFee.createFlat",
  "expandedNodes": [
    "nav.open",
    "nav.open",
    "nav.choose",
    "ui.press",
    "ui.fillUnique",
    "ui.check",
    "ui.fill",
    "component.save",
    "assert.notification",
    "assert.tableContainsAlias"
  ]
}
```

### A-009: Unsupported verb/entity combination fails

Given case line:

```text
Approve Delivery Fee component.
```

Then compiler emits:

```json
{
  "code": "HS030",
  "message": "Unsupported verb/entity combination: approve + delivery-fee-component"
}
```

### A-010: Generated Gherkin parses

Given valid source files,
when Gherkin is generated,
then Cucumber-JS should parse it without undefined steps.

## B. Runtime acceptance tests

### B-001: Create flat Delivery Fee component

Source:

```text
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

Expected runtime behavior:

```text
- Navigates to Price Schemes.
- Opens Components.
- Opens Delivery Fee.
- Opens creation form.
- Fills unique component name.
- Checks flat fee mode.
- Fills fee.
- Saves.
- Handles comment prompt if configured.
- Sees saved confirmation.
- Sees created row in table.
```

### B-002: Required field validation

Source:

```text
Open Price Schemes.
Open Components.
Choose Delivery Fee.
Create a new component.
Leave "Base Component Name" empty.
Press "Save".
A required field validation should appear for "Base Component Name".
The component should not be saved.
```

Expected runtime behavior:

```text
- Save is attempted.
- Validation appears.
- Table does not contain a new unnamed component.
```

### B-003: Save comment prompt

Source:

```text
Save the component.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.
The saved confirmation should appear.
```

Expected runtime behavior:

```text
- Prompt appears.
- Comment textarea is filled.
- Prompt is saved.
- Confirmation appears.
```

### B-004: DPS Validator output

Source:

```text
Open Validate.
Open DPS Validator.
Fill "Vendor ID" with "12345".
Fill "Customer Address" with "Invalidenstraße 1, Berlin".
Press "Calculate".
The validator output should show assignment details.
The validator output should show component details.
```

Expected runtime behavior:

```text
- Validator page opens.
- Inputs are filled.
- Calculate is pressed.
- Output sections appear.
```

## C. Developer acceptance tests

### C-001: Deterministic builds

Run compile twice without changing files.

Expected:

```text
- Generated artifact contents are identical.
- Manifest is stable except optional generated timestamp.
```

### C-002: Useful diagnostics

Introduce an invalid line:

```text
Click the weird thing.
```

Expected:

```text
- Build fails.
- Diagnostic includes file path, line number, statement text, and suggestion.
```

### C-003: Source map works

For every generated step in Gherkin, the manifest or source map can trace it back to:

```text
- original case file
- original line number
- context file, if inherited
- macro, if generated through macro expansion
```

