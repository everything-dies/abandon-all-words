# Specificity-Ranked Dispatch Prototype

## Context

RFC-0010 is accepted as direction, but not promoted to `docs/rfc/0010` yet. The remaining gate is
the data-only prototype from §8: prove the partial-order dominance model, explicit-priority escape
hatch, source-order rule, default suppression, diagnostics, and realistic ambiguity frequency.

## Goal

Build a small data-only dispatch prototype with snapshot-style tests. It should not touch the
runtime binding path, Playwright runner, or public consumer API.

## Acceptance criteria

- [ ] Exact term + exact operation beats generic operation.
- [ ] Consumer candidate suppresses default candidate.
- [ ] Local scope beats global scope when all other axes are equal.
- [ ] Exact global term and scoped generic subject are ambiguous, not guessed.
- [ ] Equal-specificity candidates in different modules emit `dispatch.ambiguous`.
- [ ] Same-specificity candidates in one declaration list use source order and explain that
      tie-breaker.
- [ ] `dispatch.shadowed` is reported for an always-dominated candidate.
- [ ] Explicit priority resolves an otherwise incomparable pair and explain marks the override.
- [ ] Equal priority remains ambiguous.
- [ ] A realistic candidate-set run reports counts for selected, ambiguous, no-match, and
      override-used decisions.

## Non-goals

- No Playwright execution.
- No RFC-0008 binding-shape redesign.
- No public dispatch API names.
- No handler module loader.
- No RFC promotion yet; promotion waits for prototype review.

## Why this matters

The specificity metric is a consumer-facing ergonomics surface. This prototype verifies that the
safe model is also usable: ambiguity should be explicit but not so frequent that the system becomes
annoying.
