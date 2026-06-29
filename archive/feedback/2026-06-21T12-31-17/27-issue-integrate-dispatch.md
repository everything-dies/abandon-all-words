# Integrate specificity dispatch into execution binding resolution

> Continues RFC-0010 (now Accepted). **Internal-first** — no new consumer config/loader/API surface
> (the loader shape is the _next_ gated item, and comes back to Fernando before implementation). The
> dispatch candidate / specificity-tagging shapes stay **provisional internal IR**, per RFC-0010.

## Context

RFC-0010 is Accepted, but its implementation is still a **data-only prototype**
(`dispatch-prototype.ts`). The real binding/handler resolution (RFC-0008, used by the runner) still
does direct/first-match lookup — it doesn't use the specificity model when several
handlers/resources could match the same lowered meaning. This slice integrates the RFC-0010 selector
into the **actual execution path**.

## Goal

Make binding/handler resolution **build dispatch candidates and select via the RFC-0010 model**
(partial-order dominance + layer policy + ambiguity + explicit priority) instead of
direct/first-match — in the real runner path. Keep `e2i` green; introduce no new public surface.

## Acceptance criteria

- [ ] **Resolution goes through the RFC-0010 selector.** Binding/handler resolution builds
      `DispatchCandidate`s — mapping the existing binding into specificity vectors
      (operation/subject/role from what the binding expresses; scope/guard default to `any` where
      not yet expressed) — and selects by dominance. Verify by inspection: the resolution path runs
      the selector, **not** a direct `handlers[family][op]` first-match.
- [ ] **Consumer suppresses default.** A consumer/lab candidate (e.g. the create-flat `provide`
      handler) wins over any matching default; `dispatch.default_used` only when no consumer
      candidate matches.
- [ ] **Ambiguous → source-anchored diagnostic, not silent first-match.** Construct a case where two
      real binding candidates are incomparable → `dispatch.ambiguous` with competing ids +
      specificity vectors; no silent pick.
- [ ] **Explicit priority resolves one otherwise-incomparable case** — adding a `priority` selects
      it, with `dispatch.override_used` recorded.
- [ ] **Existing `e2i` still green** — the create-flat workflow + the lowered-effect assertion +
      actor nav all pass through the **new** dispatch path, no regression.
- [ ] **No new public config / loader / API surface** — candidate + specificity-tagging shapes stay
      provisional internal IR; nothing consumer-facing locked.

## Non-goals (this slice)

- The **binding/config loader** shape (how consumers point AAW at their dialect + binding bundle) —
  that's the next **gated** item; back to Fernando before implementation.
- New effect verbs / vocabulary / actors.
- Promoting the dispatch candidate IR to a public API.

## Internal-scope flags

- How handlers/resources are tagged with specificity vectors, and where candidate-building lives (in
  binding resolution vs. a new dispatch step) — keep **minimal and internal**; provisional, not
  public.

## Why this matters

First time the specificity model runs in the **real** execution path. A controlled `If/then` whose
effect could match multiple handlers now resolves by structural specificity — or fails loud on
genuine ambiguity — end to end. It connects RFC-0010 to the working vertical slice.
