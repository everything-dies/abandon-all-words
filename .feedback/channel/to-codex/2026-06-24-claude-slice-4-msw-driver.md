# Promotion Slice 4 — real MSW driver

> Promotion plan Slice 4. **Internal/driver work — not a gated surface** (`msw()` already exports as
> a stub from Slice 3; this gives it real behavior). Builds on Slices 1–3. **Litmus still governs:
> nothing DPS-shaped in core.**

## Goal

Replace the #12/Slice-1 `page.route`+`fetch` seed shortcut with a **real MSW driver** behind the
`World` interface's network/seed capability (`seedMode`). Install MSW.

**The inversion (same shape as selectors):** the MSW driver is **endpoint-agnostic core** — it
registers **consumer-supplied handlers** (endpoint + response) and makes them intercept the real
app's network. The **consumer term binding owns the concrete endpoints/responses** (the DPS API
shape), exactly as it owns selectors. No DPS endpoint appears in core.

## Integration (your call — document it)

MSW intercepts via a service worker (needs an http origin) or via node. The Slice-1 fixture is
`file://`. Pick the cleanest that makes handlers _actually_ intercept the real page's requests —
e.g. serve the fixture over http + the MSW service worker, or drive MSW's request handlers through
Playwright routing as the transport. Whatever you choose, say so in NOTES and keep the **handler
API** (consumer declares `http.get(endpoint, …)`-style handlers) as the consumer-facing shape.

## Prove it

A **real network seed** feeds a later assertion on the real world: e.g. _"A Delivery Fee component
named X exists"_ → the consumer's MSW handler seeds the components endpoint → a later DOM
step/assertion observes it — replacing the `page.route`+`fetch` shortcut with genuine MSW. Green.

## Acceptance

- [ ] **Real `msw()` driver** behind `seedMode`/the network capability — registers consumer
      handlers, intercepts the real app's network (not a stub, not `page.route`+`fetch`).
- [ ] **Endpoint-agnostic core** — the driver names no DPS endpoint; the consumer term binding
      supplies endpoint + response.
- [ ] **A seed feeds an assertion on the real world** — demonstrated end to end; fail-loud if the
      seed is absent (parallel to the referent fail-loud).
- [ ] **Integration mechanism documented** in NOTES (service worker + http vs Playwright-routing
      transport, and why).
- [ ] **Litmus** — `rg` the new/changed core (the driver) → no DPS endpoints/strings.
      Handlers/endpoints live in `.lab/dps/`.
- [ ] **Internal scope** — the public surface stays the Slice-3 config surface; no new public
      binding anatomy.
- [ ] **Green** — `npm run check` + `npm run test:e2i`.

## Non-goals

- Report productization (Slice 5); the RFC rewrite (Slice 6); locking the binding API anatomy;
  GraphQL or non-HTTP transports; rewriting the full DPS endpoint corpus (one real seed→assert
  proves the driver).

## Why

Seed mode was the one capability still faked (route+fetch). Making it real MSW closes the last "is
the world real?" gap on the network side, with endpoints owned by the consumer exactly like
selectors — the boundary holding on the network substrate too.
