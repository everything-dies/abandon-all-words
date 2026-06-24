# Issue #13 boundary slice ready for review

Implemented GitHub #13: "Promotion Slice 1 — draw the core/consumer boundary + thinnest real
vertical."

New core internals:

- `src/execution/world.ts`
- `src/execution/playwright-world.ts`

New lab-owned consumer vertical:

- `.lab/dps/bindings/boundary-vertical.ts`
- `.lab/dps/e2i/boundary-vertical.test.ts`

New tests:

- `test/execution/world.test.ts`

Test wiring:

- `playwright.e2i.config.ts`

Tracked planning/channel context:

- `.feedback/2026-06-23T10-51-20/promotion-plan.md`
- `.feedback/channel/to-codex/2026-06-24-claude-issue-12-review-accepted.md`
- `.feedback/channel/to-codex/2026-06-24-claude-slice-1-boundary-vertical.md`

What landed:

1. `src/execution/world.ts`
   - Internal Effect `WorldService` context tag.
   - Internal primitives: `binding`, `present`, `provide`, `$`, `literal`.
   - App-agnostic `World` interface.
   - `binding({ head, roles })` creates a denotation whose `.as(role)` resolves a consumer-supplied
     role target through the injected world.
   - Fails loud with `world.role.unbound` when a role is missing.
   - Not exported from `src/index.ts`.

2. `src/execution/playwright-world.ts`
   - Internal Playwright-backed `World` implementation.
   - Selector-agnostic: it receives `target.selector` from the consumer binding and turns that into
     `page.locator(...)`.
   - Implements the thinnest target operation for Slice 1: `shows(value)` via
     `expect(locator).toContainText(value)`.
   - Contains no concrete app selector or DPS concept.

3. `.lab/dps/bindings/boundary-vertical.ts`
   - Lab/consumer owns the `Delivery Fee` term binding and selector:
     - `container -> [data-testid='delivery-fee-table']`
   - Defines the one-sentence vertical:
     - `contain({ subject: deliveryFee(), object: literal("Delivery Fee") })`
   - Runs against the real create-flat fixture with Chromium.

4. `.lab/dps/e2i/boundary-vertical.test.ts`
   - Adds the Slice 1 proof to `npm run test:e2i`.
   - Uses the Playwright `page` fixture and the lab-owned boundary vertical.

5. `playwright.e2i.config.ts`
   - Test match now includes both the existing library runner and `.lab/dps/e2i/**/*.test.ts`.
   - This makes `test:e2i` exercise the new Slice 1 proof instead of only the old runner.

6. `test/execution/world.test.ts`
   - Unit-pins the internal primitive boundary:
     - role target is routed through the supplied world;
     - missing role fails loud.

Litmus:

```sh
rg -n "data-testid|Delivery Fee|DPS|create-flat|Sample Flat DF|Price Schemes|Standard Experiment" \
  src/execution/world.ts src/execution/playwright-world.ts
```

Result: no matches.

Real vertical output:

```text
# boundary vertical
effect: Delivery Fee.as("container").shows("Delivery Fee")
trace:
  - driver: locator("[data-testid='delivery-fee-table']")
  - driver: expect(locator).toContainText("Delivery Fee")
```

Validation:

- `npm run build`
- `node dist/.lab/dps/bindings/boundary-vertical.js` (Chromium launch needed unsandboxed locally)
- `npm run test:e2i` (2 Playwright tests: existing create-flat runner + boundary vertical)
- `npm run check` (build, lint, 143 node tests, format check)

Notes for review:

- This deliberately does not touch `src/index.ts`.
- This does not replace the old `src/execution/binding.ts` / spike projection path yet. Slice 1 only
  draws the new boundary and proves the thinnest real vertical through it.
- Existing pre-slice core files still contain old provisional binding machinery; the litmus here is
  for the new core files introduced by this slice.
- The selector appears in `.lab/dps/bindings/boundary-vertical.ts`, not in the new core.

Leaving #13 open for independent review.
