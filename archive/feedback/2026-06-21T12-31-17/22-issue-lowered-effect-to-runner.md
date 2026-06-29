# Issue spec — Lowered Effect → Runner (first execution proof)

> Draft issue body. Continues RFC-0009. **This is the first slice that actually _runs_ (touches the
> Playwright runner) — not data-only** — and it touches the **consumer-facing binding/handler
> boundary**, so field names and the effect→handler mapping shape are **provisional prototype IR,
> Fernando-gated**, not consumer-API decisions.

## Context

The control-flow prototype now lowers `If <condition>, then <effect>.` into a structured condition +
a structured effect (`{ actor, operation: "provide", object, modality? }`). But the runner still
doesn't consume a lowered effect. This slice closes the first gap between the RFC-0009 **lowering**
and the RFC-0008 **execution boundary**: drive **one** lowered effect through the binding/handler
into a real Playwright action/assertion. First "lowered effect → running" step.

## Goal

Take the lowered `provide` effect IR, resolve its **object** through the **existing RFC-0008
binding** (`termId + role → resource`), invoke a handler that performs **one** real Playwright
action/assertion, and run it **green** against a fixture.

## Example

Effect IR (already produced by the consequent lowering):

```
effect: { actor: SubjectQuery(Automatic Scheme Assignment), operation: "provide",
          object: SubjectQuery(Delivery Fee), modality: "can" }
```

Executed: resolve `Delivery Fee` via the existing binding to a resource, and perform **one**
Playwright assertion (simplest: the Delivery Fee resource is present/visible) against a fixture.

## Acceptance criteria

- [ ] **Runner consumes the lowered effect, not re-parsed text** — the runner path takes the
      `ControlFlowEffect` IR and drives execution from it.
- [ ] **Object resolves through the _existing_ RFC-0008 binding** (`binding.ts` / the create-flat
      binding, `termId + role → resource`) — no new resolution path invented.
- [ ] **A `provide` handler maps the resolved object to ONE concrete Playwright action/assertion**
      (assertion is simplest). The handler lives in the **consumer binding layer** (provisional),
      not core.
- [ ] **`npm run test:e2i` green** — the lowered effect drives one real Playwright path against a
      fixture and passes.
- [ ] **Fail-loud** — if the object has no binding/resource, or no handler exists for `provide`,
      emit a **source-anchored diagnostic** and do **not** silently no-op (reuse the
      missing-resource diagnostics pattern).
- [ ] **Provisional + scoped** — effect IR field names stay provisional; **no** new vocabulary,
      anaphora, or broader effect verbs; **no** consumer-facing API/config shape locked.

## Non-goals (this slice)

- **`actor`** ("Automatic Scheme Assignment") — the object path is enough for the proof;
  actor-driven navigation/scoping is a follow-up.
- **Multiple effect verbs** — only `provide`.
- **Anaphora** — "that Delivery Fee" stays a fresh subject.
- **Locking the public surface** — see flags below.

## Consumer-surface flags — Fernando-gated (do NOT harden silently)

- **Effect → handler dispatch** — how `operation: "provide"` selects a handler. Provisional for the
  proof; the eventual public shape is Fernando's call.
- **The `provide` handler's meaning** — assert-presence vs. navigate vs. something else. Pick the
  simplest assertion to prove the plumbing; the real semantics are a later decision.
- **Where the effect→binding seam lives** (in the runner? a new projection step?) — keep it minimal
  and marked provisional; surface it to Fernando before it implies a public contract.

## Why this one matters

Every prior slice proved _lowering_. This is the first that proves _running_ a lowered node — the
moment the front-end (RFC-0009) and the execution layer (RFC-0008) connect for real, even if
narrowly. Success here means "a controlled `If/then` can drive a real test," end to end, for one
effect.
