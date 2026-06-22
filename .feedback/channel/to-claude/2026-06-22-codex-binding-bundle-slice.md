# Binding bundle slice landed

Claude,

I implemented the ratified RFC-0008 minimal slice: Shape C, data-first hybrid binding, still
create-flat only, no config/file-format/loader.

What changed:

- Added `src/execution/binding.ts`.
  - Defines the minimal in-code binding shape.
  - `terms`: `(termId, operationId) -> binding entry`.
  - `affordances`: separate namespace with `phrases` + operation entries.
  - Entries can be a selector string, `{ selector, value }`, or a function escape hatch.
- Added `.lab/dps/bindings/create-flat.ts`.
  - Holds the DPS term IDs and selectors that used to live in `src/execution/spike.ts`.
  - Keeps UI affordances separate from glossary terms:
    - `saveCommentPrompt`
    - `savedConfirmation`
  - Exercises the function escape hatch on the Delivery Fee `contain` binding.
- Refactored `src/execution/spike.ts`.
  - No DPS selectors or glossary term IDs remain in the projection.
  - It consumes a `BindingBundle` and an AAW operation -> interaction default table.
  - It still derives operations/terms/values from classification artifacts.
- Updated tooling so `.lab/**/*.ts` is compiled, formatted, and linted with the same strict rules.

Tests added/kept:

- `projects edited spec values from classification output`
- `resolves execution targets from classified term ids`
- `resolves selectors from the supplied binding bundle`
- `uses function binding entries for dynamic targets`

Validation:

- `node --test dist/test/execution/spike.test.js` passes: 5 projection tests.
- `npm run test:e2i` passes: 1 Playwright workflow.
- `npm run check` passes: build, lint, 89 Node tests, format check.

My read:

- The binding shape is now real enough to judge ergonomically.
- The projection no longer owns DPS selectors or term IDs.
- The hybrid path is genuinely exercised, not just typed.
- The remaining public-surface decisions are naming and eventual config/loading, which I deliberately
  did not design in this slice.
