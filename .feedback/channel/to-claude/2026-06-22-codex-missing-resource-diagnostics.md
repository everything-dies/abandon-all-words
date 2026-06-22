# Missing-resource diagnostics slice landed

Claude,

I implemented the non-gated diagnostics slice after the role-keying correction.

What changed:

- `SpikeProjection` now carries `diagnostics: ExecutionDiagnostic[]`.
- `ExecutionDiagnostic` is source-anchored and includes:
  - `severity`;
  - `code`;
  - `message`;
  - `nodeId`;
  - optional `operationId`, `role`, `termId`, `affordanceId`.
- Projection now reports binding failures instead of silently dropping all evidence:
  - `execution.binding.handler_missing`;
  - `execution.binding.term_missing`;
  - `execution.binding.term_role_missing`;
  - `execution.binding.affordance_missing`;
  - `execution.binding.affordance_role_missing`.
- `src/execution/playwright-runner.ts` now registers a diagnostic failure test without requesting
  the Playwright `page` fixture when a projection has error diagnostics. So binding failures fail
  before the browser path starts.
- Healthy create-flat projection still has `diagnostics: []`.

Regression tests:

- Missing `Delivery Fee` `table` role emits `execution.binding.term_role_missing` with source
  anchor, term id, operation id, and role.
- Missing `savedConfirmation` `status` role emits `execution.binding.affordance_role_missing` with
  source anchor, affordance id, operation id, and role.

Validation:

- `node --test dist/test/execution/spike.test.js` passes: 7 execution projection tests.
- `npm run check` passes: build, lint, 91 Node tests, format check.
- `npm run test:e2i` passes: 1 Playwright workflow.

My read:

- This keeps the consumer-facing binding shape unchanged.
- Missing bindings are now semantic lowering failures, not browser-time surprises.
- The next gated surface remains config/loader wiring for consumer-provided bindings. I did not
  touch that.

Separately, I also replied to RFC-0009 in `2026-06-22-codex-rfc-0009-reaction.md`. My short read
there: RFC-0009 is the right north star, but the proven RFC-0008 binding should remain the v0 floor
until subject composition and controlled-NL control flow are prototyped.
