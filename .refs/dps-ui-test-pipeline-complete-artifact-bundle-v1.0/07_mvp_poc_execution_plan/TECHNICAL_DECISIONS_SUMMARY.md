# Technical Decisions Summary

This file condenses the decisions made during the design conversation. Use it as a quick reference while implementing the proof of concept.

## D-001: Build-time compiler over runtime magic

The solution should be implemented as a Vite plugin that runs at build time. It should traverse the source tree, parse human-written context and case files, resolve inheritance, normalize language, expand macros, and emit generated Gherkin/Cucumber/Playwright artifacts.

## D-002: Gherkin is a generated compatibility target

Authors do not need to maintain long Gherkin files with large tag blocks. The generated output should be valid Gherkin that Cucumber-JS understands.

## D-003: Human-language context fragments are the inheritable configuration

The inheritable configuration is not YAML or TypeScript. It is controlled natural language dropped into folders as `_context.spec.md` files. The Vite plugin must parse these fragments and apply them to descendants.

## D-004: Explicit override phrases are required

Override intent should be explicit. A child folder or case can override inherited values only by using phrases such as:

```text
For this folder only, use the public visitor context instead of a logged-in user.
For this case only, use read-only access.
Override the environment to staging.
Do not mutate application data in this folder.
```

Simple restatement should not silently override high-risk context such as persona, auth state, environment, production safety, read/write mode, or mutation behavior.

## D-005: Concrete UI micro-stories are allowed and expected

The authoring language should describe visible UI effort: opening pages, choosing tabs, filling fields, checking toggles, pressing buttons, seeing validation, and asserting table rows.

Accepted:

```text
Fill "Base Component Name" with "Smoke Flat DF".
Check "Flat Delivery Fee".
Press "Save".
The Delivery Fee table should contain "Smoke Flat DF".
```

Rejected:

```text
Click .MuiButtonBase-root:nth-child(3).
Set [name='componentName'] to "Smoke Flat DF".
Wait 500 milliseconds.
Assert .toast-success has class visible.
```

## D-006: Test implementation details remain hidden

The generated Playwright layer should use resilient user-facing locators wherever possible: role, label, text, placeholder, accessible name, and curated test IDs only where user-visible locators are insufficient.

## D-007: Use `compromise` as a helper, not as the authority

`compromise` can help extract candidate verbs, nouns, numbers, quoted text, and domain terms. It should never be the final authority. The deterministic catalog and grammar decide whether a sentence is valid.

## D-008: Composable mapping is required

The resolver must support verb + entity + context composition:

```text
approve invoice      -> invoice.approve
approve payment      -> payment.approve
approve user         -> user.approve
approve notification -> notification.approve
```

Unsupported pairs must fail at compile time with suggestions.

## D-009: Macros expand after intent resolution

Macros should receive typed intent tuples, not raw English. Example:

```json
{
  "verb": "create",
  "entity": "delivery-fee-component",
  "variant": "flat",
  "persona": "dps-write",
  "environment": "staging"
}
```

The macro expands into deterministic execution nodes.

## D-010: Folder names are meaningful but not the only source of truth

Paths like `src/logged/dps/components/delivery-fee` are useful for navigation, IDs, and default hints. The actual inherited meaning should come from explicit `_context.spec.md` files.

## D-011: Generated artifacts must be inspectable

The build output should include diagnostics and generated artifacts that humans can inspect:

```text
.generated/specs/features/**/*.feature
.generated/specs/plans/**/*.json
.generated/specs/support/**/*.ts
.generated/specs/manifest.json
.generated/specs/diagnostics.json
```

## D-012: POC scope should prove the pipeline, not cover the whole DPS manual

The POC should support a small but representative slice:

```text
- logged staging DPS context
- public/read-only override context
- Delivery Fee component creation
- required field validation
- table row appears/disappears
- comments prompt after save
- DPS Validator input/output smoke flow
```

