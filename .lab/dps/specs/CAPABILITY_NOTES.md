# Capability Notes From The DPS Spec Draft

These notes capture gaps exposed while translating the manual into specs. They are not executable
spec source.

## Required Language Capabilities

- Scenario headings: one file may contain multiple scenarios at different abstraction levels.
- Context inheritance: shared safety and environment context should not be repeated in every file.
- Intent-level macros: `I create a flat Delivery Fee component...` should expand to a known workflow
  when a team wants concise specs.
- Workflow-level actions: detailed UI steps must still be available when the journey itself matters.
- Current subject tracking: `the component`, `that Delivery Fee component`, `the same save`, and
  `the selected vendor` need source-backed resolution.
- Sequenced outcomes: `first attempt fails` and `every later attempt succeeds` should become a
  deterministic operation sequence, not free text.
- Retry action binding: `retry the same save` must bind to the previous failed save operation.
- Repeated rows: intervals, thresholds, filters, variants, and target groups need add/remove/update
  operations.
- Conditional blocks: `if condition is active` and `if All Day is off` need typed execution policy.
- Optional actions: optional Priority, Parent Verticals, Target Groups, and parameters need either a
  fixture policy or a skip policy.
- Relationship assertions: campaigns overriding ASA, subscriptions affecting only subscribers, and
  partial experiments falling back to lower assignments should resolve through the glossary graph.
- File workflows: CSV download, edit, choose, upload, schema validation, and row-level diagnostics
  need their own operation family.

## Technical Bindings Developers Will Need To Supply Later

- Which visible controls correspond to `Price Schemes`, `Components`, `Delivery Fee`, and each
  assignment surface.
- Which fields and controls are represented by labels such as `Base Component Name`, `Delivery Fee`,
  `Flat Delivery Fee`, `All Day`, and `Repeat on`.
- Which operation-level mock outcomes exist for save, load, calculate, upload, and retry behavior.
- How manual concepts map to app state, MSW handlers, fixture rows, and Playwright locators.
- How DPS Validator output should be asserted when the UI displays both a human summary and JSON
  details.
- How date/time, money, percentage, distance, and duration values should be normalized.

## UI Repo Access

The UI repo is not required for this exploratory translation. It will become important when we want
to connect these specs to concrete capabilities: accessible names, page structure, MSW handlers,
mock operation IDs, validator payloads, and stable Playwright selectors.
