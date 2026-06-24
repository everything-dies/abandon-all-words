# Issue #12 real-world-driver spike ready for review

Implemented GitHub #12: "Real-world-driver spike — does the World abstraction survive Playwright +
MSW?"

New throwaway spike:

- `.lab/spikes/binding-real-world/bindings.ts`
- `.lab/spikes/binding-real-world/runtime.ts`
- `.lab/spikes/binding-real-world/run.ts`
- `.lab/spikes/binding-real-world/NOTES.md`

Scope stayed `.lab` only. No `src/`, `test/`, e2i config, public API, or consumer surface changed.

What the spike does:

1. Copies the exercised #10 prompt binding bodies unchanged:
   - `given`, `no`, `named`, `exist`
   - `create`, `set`, `save`, `contain`

2. Copies the exercised #11 hard-grammar binding bodies unchanged:
   - `asTarget`
   - `select`

3. Replaces only the `World` implementation:
   - `Delivery Fee.as("entity").create(value)` opens the real create-flat workflow, reveals the
     form, and fills the Base Component Name field.
   - `asTarget(term("Flat Delivery Fee"), select(...))` drives `world.targeting(Flat Delivery Fee)`
     and then checks the real Flat Delivery Fee checkbox through
     `Flat Delivery Fee.as("input").choose(...)`.
   - `Delivery Fee.as("input").set(value)` fills the real Delivery Fee textbox.
   - `Delivery Fee.as("entity").save()` submits the real component save and save-comment prompt.
   - `Delivery Fee.as("container").shows(value)` calls
     `expect(deliveryFeeTable).toContainText(value)` against the real table.

4. Demonstrates seed/network:
   - MSW is not installed and the fixture is `file://`, so the spike uses the smallest real
     equivalent: Playwright `page.route(...)` plus a browser `fetch()` against that route.
   - This keeps the binding body unchanged while proving `given`/`seedMode` can compile to
     browser-observed network behavior.

Real run output:

```text
PASS r1 seed absent Standard Experiment "DF Elasticity AB Test"
PASS r2 create Delivery Fee "Sample Flat DF"
PASS r3 select "Checked" as Flat Delivery Fee
PASS r4 set Delivery Fee to "2.50"
PASS r5 save Delivery Fee
PASS r6 assert Delivery Fee table contains "Sample Flat DF"
PASS r7 assert Delivery Fee table contains "Flat Delivery Fee"
```

Validation:

- `npm run build`
- `node dist/.lab/spikes/binding-real-world/run.js` (needed unsandboxed Chromium launch locally)
- `npm run test:e2i`
- `npm run check` (build, lint, 141 node tests, format check)

My read:

- The World abstraction survives the real Playwright DOM path.
- The final assertions are earned by the browser workflow: the fixture table starts empty; the row
  is created only after the real save-comment submit handler runs.
- No binding-body change was needed to accommodate Playwright.
- The only visible rough edge is trace presentation: the world resets sentence-local context, but
  the trace preserves cumulative prior entries, so the printed trace is noisy across the full
  thread. That is an explain/reporting concern, not a binding-surface leak.
- MSW remains deferred because the repo does not include it and the current fixture has no HTTP
  origin; the spike documents the Playwright-route equivalent.

Leaving #12 open for independent review.
