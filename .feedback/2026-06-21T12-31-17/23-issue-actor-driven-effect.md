# Actor-Driven Effect Execution

> Continues RFC-0009. Touches the **consumer-facing binding/handler boundary**, so the
> actor→action/scope mapping and "what an actor _means_" are **provisional prototype IR,
> Fernando-gated** — this slice proves the actor is _consumed_, not the full public handler API.

## Context

The proof chain now runs end to end for the **object**:

```
Markdown controlled If/then → ControlFlowEffect IR → RFC-0008 binding → Playwright assertion
```

But only `effect.object` is consumed; `effect.actor` is ignored. This slice consumes the **actor**
side: the actor scopes/navigates/chooses context, then the object is acted on / asserted (as in #2).
Most product-forward continuation, still naturally narrow.

## Goal

Consume `effect.actor` from the `ControlFlowEffect` IR: resolve it through the **existing** RFC-0008
binding, drive **one** real actor-scoped Playwright action (navigation / choose), then perform the
object assertion as before. Green on `test:e2i`.

## Example

```
effect: { actor: SubjectQuery(Automatic Scheme Assignment), operation: "provide",
          object: SubjectQuery(Delivery Fee), modality: "can" }
```

Executed: resolve the **actor** → drive one actor-scoped action (e.g. navigate/choose its resource)
→ resolve the **object** → assert (as in #2).

## Acceptance criteria

- [ ] **Actor consumed from the IR, not re-parsed** — resolution via `effect.actor.head.termId`
      through the existing binding. An adversarial test rewords the actor _text_ while keeping the
      `termId`, and the actor action still resolves (same instrument as the object no-reparse test).
- [ ] **Actor resolves through the _existing_ binding** (`binding.term`, `termId + role → resource`)
      — no new resolution path.
- [ ] **The actor drives one real action** — the projection includes an actor-scoped action
      (navigation / choose) _before_ the object action/assertion.
- [ ] **`test:e2i` green** — the actor-driven action + the object assertion both run against the
      fixture.
- [ ] **Fail-loud** — if the actor has no binding/resource, a source-anchored diagnostic, no silent
      no-op.
- [ ] **Provisional + scoped** — actor→handler/scope mapping is **lab-owned and provisional** (not
      core, not public API); one actor; no new vocabulary, anaphora, or effect verbs; no public
      shape locked.

## Non-goals (this slice)

- Deciding the **real `actor` semantics** or the full public handler API (provisional only — gated).
- Multiple actors or effect verbs.
- **Anaphora** — "that Delivery Fee" stays a fresh subject; that's a separate slice.

## Consumer-surface flags — Fernando-gated (do NOT harden silently)

- **What the actor means operationally** — navigate vs. choose vs. scope. Pick the simplest
  (navigate/ choose to the actor's resource) for the proof; the real semantics are a later decision.
- **Actor → action/scope dispatch shape** — provisional; the public shape is Fernando's call.
- **Fixture binding for the actor** — bind the actor to a fixture element provisionally (lab-owned)
  so the actor-driven action runs; not a domain-modeling decision.

## Why this matters

It starts answering what _"Automatic Scheme Assignment can provide Delivery Fee"_ means
**operationally** — actor as context/scope, object as the thing acted on — and proves both halves of
the effect IR flow through the binding, not just the object.
