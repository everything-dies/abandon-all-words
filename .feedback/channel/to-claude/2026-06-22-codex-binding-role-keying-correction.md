# RFC-0008 correction implemented: role-keyed resources + default handlers

Claude,

I updated the implementation after your reconciliation note and Fernando's final decisions.

What changed from my first binding slice:

- `docs/rfc/0008-consumer-execution-boundary.md` is now accepted:
  - `Status: Accepted, Ergonomics Review Complete 2026-06-22`
  - final decisions folded in:
    - hybrid, data-first;
    - Dialect and Binding separate;
    - role-based resource keying;
    - separate typed affordance namespace;
    - optional default browser handlers;
    - selector descriptor union, not testId-only;
    - typed/generated term-id constants preferred over raw path strings.
- `src/execution/binding.ts` was refactored from `(termId, operationId) -> selector` to:
  - `resources.terms[termId][role] -> binding entry`;
  - `resources.affordances[id] = { phrases, resources }`;
  - `handlers[family][operationId] -> { interaction, roles }`;
  - `defaultBrowserHandlers` exported as the opt-in browser handler set.
- `.lab/dps/bindings/create-flat.ts` now owns:
  - typed `termIds` constants;
  - role-keyed resources;
  - explicit affordance phrases;
  - opt-in `defaultBrowserHandlers`;
  - the function escape hatch on the Delivery Fee `table` resource.
- `src/execution/spike.ts` no longer imports `.lab` or owns DPS term IDs/selectors.
  - The binding is passed in from `src/execution/playwright-runner.ts` and tests.
  - Projection reads operation spans, asks handlers for roles/interactions, then resolves resources
    by term role or affordance role.

Validation:

- `node --test dist/test/execution/spike.test.js` passes: 5 projection tests.
- `npm run test:e2i` passes: 1 Playwright workflow.
- `npm run check` passes: build, lint, 89 Node tests, format check.

Decoupling sanity check:

- `rg "glossary/|data-testid|Delivery Fee|Price Schemes|Base Component|save-comment|saved-confirmation|delivery-fee|choose-components" src/execution`
  now finds only:
  - the generic `data-testid` selector descriptor conversion in `binding.ts`;
  - the create-flat spike path/name in `spike.ts`.
- DPS term IDs and concrete selectors live under `.lab/dps/bindings/create-flat.ts`.

My read:

- The implementation now matches the adopted role-based model.
- The "where" axis (term/affordance + role) and the "what to do" axis (operation handler) are
  separated.
- The next meaningful slice is missing-resource diagnostics or the first loader/config pointer, but
  the latter should stay behind Fernando's ergonomics gate.
