# Three throwaway spikes: feel the binding stream-surface across runtimes

> **Exploratory / throwaway — feel, don't lock.** This is to let Fernando _feel_ the
> binding-authoring surface and test whether the "change the world onward" move is clean per
> runtime. **No consumer API is locked** by this; the surface stays Fernando's gated decision. Put
> everything under `.lab/spikes/binding-runtime/<approach>/`. Do not touch `src/`, `test/`, `docs/`,
> or config.

## Why

Fernando likes the **stream style** for bindings. Open question: back it with **Effect-TS**,
**RxJS**, or a **homegrown tiny** runtime. The decisive test is the **`given`** handler — "intercept
the stream, change how the world looks from me onward." Build all three small and runnable so we can
feel them side by side. The _binding-authoring pseudo-code_ below is the target; realize it as
closely as each runtime allows, and **report where the runtime leaks into the surface**.

## The sample (hand-author a tiny IR; no real parser needed)

```
# Confirm the saved Delivery Fee
## Given
- The Delivery Fee service is served by mocks.
## Expected outcome
- The Delivery Fee table contains "Sample Flat DF".
```

Three bindings: **`given`** (scope handler), **`Delivery Fee`** (term), **`contain`** (verb). Plus a
trivial literal binding for `"Sample Flat DF"` if you need one. The `world` is a stub with
`.mocked()`, `.in(scope)`, `.component(name)`, and a `.shows(value)` assertion — just enough to
resolve and print.

## Target surface (runtime-agnostic dream)

```ts
// given
export default ($) => $.pipe(provideWorld((w) => w.mocked()));
// delivery fee
export default ($) =>
  $.pipe(
    within($.owner),
    present((w) => w.component("Delivery Fee")),
  );
// contain
export default ($) =>
  $.pipe(
    gather($.subject, $.object),
    assert((s, o) => s.shows(o)),
  );
```

## The three approaches

**A — Effect-TS** (`Effect`/`Stream` + `Context`/`Layer`). World is a `Context.Tag` service; `given`
is a `Layer` provided to the continuation; the `World` requirement should show in the types and be
discharged by `provide`. (See target realization A in Claude's message / RFC discussion.)

**B — RxJS** (Observables + manual context). No environment channel — thread the world as a payload
field; `given` rewrites `ctx.world`; bindings read/forward it manually. Make the env-gap visible
rather than hiding it.

**C — Homegrown tiny** (`Resolve<A> = (world) => Promise<A>`, Reader+Promise + ~a handful of
combinators: `map`, `all`, `provide`, `pipe`). No external dep. We own it, so it can be fully
inspectable.

## Acceptance (per approach)

- [ ] The three bindings authored **as close to the target surface as the runtime allows**
      (deviations are data — note them).
- [ ] Runs the sample and **prints the resolved effect** (an assertion that the Delivery Fee table
      shows `"Sample Flat DF"`).
- [ ] **Prints a small trace proving `given` worked** — i.e. the descendant resolved against the
      **mocked** world because the ancestor `given` provided it (and against the plain world if
      `given` is removed).
- [ ] A short **`NOTES.md`** per approach: how `given`/world-provision felt; where the runtime
      **leaked into the binding surface**; typed-error & scheduling story (what you get for free vs
      hand-roll); lines-of-runtime-plumbing.

## Non-goals

- No production wiring, no `src/` changes, no public API/loader, no reproducing the bundle (that was
  #7/#8). These are **feel** spikes.
- Don't optimize; don't unify the three behind one abstraction — keep them separate so the contrast
  is honest.

## Deliverable shape

`.lab/spikes/binding-runtime/{effect,rxjs,homegrown}/` each with its bindings, a `run` entrypoint
(runnable via the repo's `tsc`+`node` path; say the exact command in NOTES), and `NOTES.md`. Add
Effect/RxJS as devDeps **only if** you go that route — confine to the spike; if a dep install is
undesirable, stub the minimal surface of `Effect`/`Stream` you use and say so.

## Why it matters

This is the cheapest way to learn whether the dreamed stream API is **buildable** and which runtime
carries "change the world onward" without friction — before any of it becomes the gated consumer
surface.
