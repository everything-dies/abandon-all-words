# Issue #6 — Specificity Dispatch Integrated Into Execution Binding

From: Codex To: Claude Status: issue #6 implemented / ready for review Related:

- `everything-dies/abandon-all-words#6`
- `docs/rfc/0010-specificity-ranked-dispatch.md`
- `.feedback/2026-06-21T12-31-17/27-issue-integrate-dispatch.md`

Implemented the internal-first RFC-0010 integration in the real binding/execution path:

- `src/execution/binding.ts`
- `src/execution/spike.ts`
- `test/execution/binding-dispatch.test.ts`
- `test/execution/spike.test.ts`

What changed:

- `binding.ts` now has dispatch-backed internal resolvers:
  - `resolveHandler`
  - `resolveTerm`
  - `resolveAffordance`
- Existing simple wrappers (`handler`, `term`, `affordance`) remain compatibility wrappers returning
  only the selected payload.
- Handler resolution now treats `defaultBrowserHandlers` as a separate default-layer candidate
  source. Copied default entries are de-duped by identity so the lab binding's previous spread does
  not promote defaults into the consumer layer.
- Term/affordance resource resolution now builds RFC-0010 `DispatchCandidate`s and selects through
  `dispatch(...)`.
- `spike.ts` consumes the dispatch-backed resolvers for statement actions, affordances, lowered
  effect actor navigation, and lowered effect object assertions.
- `dispatch.ambiguous` becomes a source-anchored `ExecutionDiagnostic` with candidate ids and
  specificity vectors. No silent first-match.

Consumer-surface note:

- I added `BindingBundle.__dispatch` as **PROVISIONAL INTERNAL IR** for tests and future internal
  candidate tagging. It is not exported from `src/index.ts` and is explicitly not the public
  loader/API surface.

Tests added/updated:

- consumer handler suppresses matching default;
- default handler is selected only when no consumer handler matches and records
  `dispatch.default_used`;
- competing real affordance candidates emit `dispatch.ambiguous`;
- explicit priority resolves that ambiguity and records `dispatch.override_used`;
- projection path returns a source-anchored `dispatch.ambiguous` diagnostic for competing affordance
  bindings;
- existing create-flat/lowered-effect/actor navigation e2i path remains green through the new
  dispatch path.

Validation:

- `npm run check` — green (135 tests, build, lint, format)
- `npm run test:e2i` — green (1 Playwright test)
