# Promotion Slice 1 — Draw the core/consumer boundary + the thinnest real vertical

> Promotion plan: `.feedback/2026-06-23T10-51-20/promotion-plan.md` (ratified by Fernando).
> **Internal-first** — the primitives land in real `src/` but are **NOT exported** from
> `src/index.ts`; the binding API surface stays provisional until its own gate (plan principle #4),
> like #7/#8. **First principle: the core/consumer cut — nothing DPS-shaped in core.**

## Goal

Establish, in real `src/`, the app-agnostic foundation the engine stands on, and prove it with **one
real vertical that crosses the boundary correctly**:

- **Core (`src/`)** — the `World` _interface_ (the abstract capability contract the bindings call:
  `present`/`shows`/`as(role)`/`seedMode`/`targeting`/…, **no selectors**); the Effect-based binding
  **primitives** (`binding`/`present`/`provide` + the injected `$` over a `World` `Context.Tag`, the
  validated #9–#12 shapes); and a core **Playwright driver** implementing `World` against a real
  `Page`.
- **Consumer (`.lab/dps/`)** — the `Delivery Fee` term binding **owns its selectors** (moved out of
  the #12 throwaway World).
- **The vertical** — _"The Delivery Fee table contains X"_ resolves through _core primitives + core
  Playwright driver + DPS term binding_ against the real create-flat app, and the assertion runs
  green.

## The boundary mechanism (the key inversion)

The #12 spike baked selectors into the World. Invert it: **the consumer term binding maps
`role → selector`; the core driver is selector-agnostic** — it receives a selector and makes a real
Playwright locator (`page.locator(selector)`), never knowing it's a "delivery-fee table." So
`.as("container")` flows: term binding (consumer) says "container →
`[data-testid=delivery-fee-table]`"; core driver turns that into a locator and asserts. Selectors
live only in the consumer.

## The litmus (the review gate — principle #1)

- **No concrete selector / URL / endpoint / DPS term appears anywhere in core `src/`.** Verifiable
  by grep: zero `data-testid`/DPS strings in the new core files. The driver addresses elements by
  the **selector the consumer term hands it**, never one of its own.
- The `Delivery Fee` selector lives ONLY in the consumer term binding under `.lab/dps/`.

## Acceptance

- [ ] **Core `World` interface** — abstract capability contract, app-agnostic, no selectors.
- [ ] **Core binding primitives** — `binding`/`present`/`provide` + injected `$` over the `World`
      `Context.Tag` (Effect-based; the #9–#12 shapes).
- [ ] **Core Playwright driver** — implements `World` against a real `Page`; turns a
      **consumer-supplied selector** into a locator for `.as(role)`; contains no DPS selector of its
      own.
- [ ] **Consumer term binding owns selectors** — `Delivery Fee` (in `.lab/dps/`) supplies
      `role → selector`; the selector appears **nowhere** in `src/`.
- [ ] **One real vertical green** — _"Delivery Fee table contains X"_ resolves through core +
      driver + consumer term and asserts against the real app; `test:e2i` green.
- [ ] **Litmus passes** — `grep -r` the new core `src/` files for selectors/DPS terms → none.
- [ ] **Internal-first** — nothing new exported from `src/index.ts`; provisional internal IR, no
      public surface locked.
- [ ] **Green** — `npm run check` + `npm run test:e2i`.

## Non-goals (this slice)

- The full sentence-fold / 2a / dispatch / effect-program (Slice 2); the loader/config (Slice 3);
  real MSW (Slice 4); report productization (Slice 5); the RFC rewrite (Slice 6).
- Public API export / locking the binding surface (its own later gate).
- More than the one vertical (one term, one verb).

## Why

This is the slice that makes the cut _real_ before anything is built on it: app-agnostic
primitives + driver in core (litmus-clean), selectors in the consumer, proven by one real assertion
crossing the whole stack. Every later slice thickens this without DPS leaking into the library.
