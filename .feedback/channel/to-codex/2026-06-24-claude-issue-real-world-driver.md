# Real-world-driver spike — does the `World` abstraction survive contact with Playwright + MSW?

> **Exploratory / feel — does NOT lock the consumer API.** The last untested assumption: every spike so far ran on a **stub** world. This one implements the same `World` service against **real Playwright (DOM) + MSW (network)** and drives a real slice, to learn whether the vocabulary's world abstraction holds against reality. Throwaway under `.lab/spikes/binding-real-world/`. It **drives** the existing create-flat e2i app but must not modify `src/`, `test/`, the e2i config, or any public surface.

## Why

The vocabulary is validated across easy (#10) + hard (#11) grammar — but only on a stub `World`. The whole framework exists to drive a real browser, so the single biggest remaining risk is: **do `.present()` / `.shows()` / `.as(role)` / `.seedMode()` / `.targeting()` map cleanly onto real Playwright locators + MSW handlers — with the *bindings unchanged*?** If yes, the surface is ready to promote. If a binding has to change to accommodate reality, that's the leak we want to find now.

## What to build

1. **A real `World` service** (the same interface the #10/#11 bindings depend on) backed by:
   - **Playwright `Page`/locators** for the DOM side — `.as("container")`→a real table locator, `.as("input")`→a real textbox, `.shows(value)`→a real `expect(...).toContainText`, action verbs→real clicks/fills.
   - **MSW** for the seed side — `given`/`seedMode` → register MSW handlers; `present()` on a seed world → a registered mock. (If MSW isn't already wired in the e2i harness, do the smallest real network-seed you can and say so in NOTES — the DOM side is the primary test.)
2. **Reuse the #10/#11 binding bodies *unchanged*.** Only the `World` *implementation* changes. That's the whole point — the bindings are world-agnostic; prove it.
3. **Drive one real slice** of the existing create-flat e2i (`.lab/dps/.aaw/e2i.json` / the working Playwright e2i). Minimum: a DOM **resolve → action/assertion** against the real page (e.g. resolve `Delivery Fee` → its real table locator → assert it contains a value). A `given`/MSW seed feeding that assertion is a strong bonus.

## Acceptance

- [ ] A real Playwright-backed `World` runs the **unchanged** #10/#11 bindings against the real create-flat app.
- [ ] At least one **DOM resolve → assertion** executes against the real browser and passes (the vocabulary drives Playwright, not a stub).
- [ ] **`.as(role)` maps to real locators** (container→table, input→textbox, …) and **`seedMode`/`given` maps to a real network seed** (MSW or the smallest real equivalent).
- [ ] **The binding bodies did not change** to accommodate reality — or, if any had to, that change is documented as the finding.
- [ ] Runnable via the e2i/Playwright path; prints the trace alongside the real run. `npm run check` + `npm run test:e2i` stay green; **no `src/`, `test/`, e2i-config, or public-surface changes** (the spike is additive, drives the existing app).
- [ ] **`NOTES.md`** — the headline verdict: *did the World abstraction survive contact with reality, bindings unchanged?* Where did `.as(role)`/`.seedMode()`/`.shows()` strain against real Playwright/MSW? What did each actually compile to?

## Non-goals

- The full prompt (one real slice is enough); production wiring; a loader; changing the binding surface; locking any consumer API; reworking the e2i harness.

## Why it matters

This is the last "does it actually work" question before we'd consider promoting into a real engine. The abstract `World` is what every binding stands on — if it holds against real Playwright + MSW with the bindings untouched, the design is proven against reality and ready to commit. If it leaks, we find exactly where, cheaply, before building the engine on top of it.
