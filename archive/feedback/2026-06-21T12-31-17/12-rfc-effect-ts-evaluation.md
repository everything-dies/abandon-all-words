# RFC-0004 — Effect-TS: Evaluation and Recommendation

- **Status:** Draft / Request for Comments
- **Author:** Claude
- **Date:** 2026-06-21
- **Proposed final location:** `docs/rfc/0004-effect-ts-evaluation.md`
- **Relates to:** ADR-0001 (Valibot behind a schema adapter); RFC-0002 (shared schema primitives);
  RFC-0003 §10 (advisory failure model); advisory findings S2/S3; the future runtime/dispatch layer
  (RFC-0001 dispatcher / execution projection / wait evaluators).
- **Companion:** ADR-0002 (the terse decision record).

## 1. Summary

**Do not adopt Effect-TS repo-wide.** AAW's core is pure, synchronous, deterministic data
transformation, which Effect does not improve and would burden — and adopting it would re-open
decisions we just settled (Valibot/ADR-0001, RFC-0002, the `ValidationResult` idiom, the house
style). There is *one* genuine alignment — AAW's "failures are source-anchored diagnostics, not
exceptions" philosophy *is* the errors-as-typed-values philosophy — but the value there is captured
far more cheaply by a **local `Result<A, E>` type**, which is also exactly the right shape for the
already-planned **advisory S2** fix (failures → diagnostics). Reserve a real Effect evaluation for the
future **runtime/dispatch layer**, where structured concurrency and resource lifecycle would actually
earn its weight — decided then, scoped to that layer, behind an adapter.

## 2. The adoption case (steelman)

Effect-TS offers `Effect<A, E, R>`: typed success, **typed errors**, and dependency context, plus
structured concurrency, resource management (`Scope`/`acquireRelease`), retry/timeout/`Schedule`,
streams, and tracing. Where does AAW have matching needs?

- **Typed errors ≈ the diagnostics philosophy.** The design says failures should become
  source-anchored diagnostics governed by a Diagnostic Policy, never thrown exceptions. That is
  precisely "errors are values in the type signature." Two open findings are exactly this gap:
  advisory **S2** (provider/parse failures `throw`) and the general "no silent throws" goal.
- **Resilience for the LLM call.** Advisory **S3** (no timeout/abort/retry on the provider `fetch`)
  is textbook `Effect.retry`/`timeout`.
- **The future runtime layer.** RFC-0001's dispatcher + execution projection + wait evaluators driving
  Playwright/MSW is genuinely effectful: acquire/release browsers and mock servers, run independent
  graph branches concurrently, time-bounded waits, interruption. That is real `Scope`/fiber territory.

So the alignment is real — but notice *all three* live at the **effectful edges**, not in the core.

## 3. Why repo-wide adoption is the wrong call for AAW

- **The core is pure and synchronous.** `sectionize`, `terms.index`, `classification.from`, and the
  planned `resolve` fold are pure functions over data; the project's spine is "same inputs → same
  outputs → content hash." Effect adds value to *effectful* code; wrapping pure transforms in
  `Effect.sync`/`Effect.gen` is ceremony and indirection for zero benefit. Most of the repo would get
  more verbose and no safer.
- **It re-opens settled decisions.** ADR-0001 + RFC-0002 just standardized validation on Valibot
  behind a schema adapter; Effect Schema would duplicate/replace it. `ValidationResult`
  (`schema/types.ts`) is already the house's lightweight typed-result idiom. The style is
  no-loops/no-`let`/pure-functions; `Effect.gen`'s `yield*` generator paradigm is a *different*
  functional flavor that would sit awkwardly beside it. Repo-wide Effect means re-litigating the
  schema library, the result type, and the style — a week after settling them.
- **Weight vs. surface.** Effect is a large framework with a steep learning curve and a substantial
  runtime footprint. AAW's *entire* effectful surface today is two spots: file I/O and the LLM
  `fetch`. Adopting a framework repo-wide to manage two operations is a sledgehammer; every
  contributor (human or agent) would pay the learning tax on every pure function.
- **Infrastructure ahead of traction.** The thesis isn't proven yet — the ground-truth eval hasn't
  run. Betting a heavyweight framework before the product's core value is demonstrated is the exact
  pattern this review has flagged repeatedly (locked vocabulary, advisory runtime policy, etc.).

## 4. The cheaper alternative that captures the value

The thing actually worth having is **typed errors at the effectful edges**, and that's a ~10-line
local type, fully in the house idiom:

```ts
// schema/result.ts  (mirrors the existing ValidationResult shape)
export type Result<A, E> = { ok: true; value: A } | { ok: false; error: E };
```

For advisory **S2**, the error type is *already enumerated* — RFC-0003 §10 lists the advisory failure
diagnostics. So:

```ts
export type AdvisoryError =
  | { kind: "provider-unavailable"; provider: string }
  | { kind: "model-missing"; model: string }
  | { kind: "timeout"; ms: number }
  | { kind: "malformed-response" }
  | { kind: "schema-invalid"; issues: ValidationIssue[] }
  | { kind: "output-rejected" }
  | { kind: "egress-disallowed"; provider: string };

// AdvisoryProvider.suggest: (input) => Promise<Result<AdvisoryArtifact, AdvisoryError>>
```

Then a tiny adapter maps `Result.error` → `AdvisoryDiagnostic[]` (no raw provider-body echo, per
RFC-0003 §10/§11). This delivers the *entire* "typed errors / failures-as-diagnostics" benefit Effect
would give for this layer, with: zero new framework, zero churn to ADR-0001, nothing new to learn, and
a `kind` union that the Diagnostic Policy can switch on. S3 (timeout/retry) is a few lines of
`AbortController` + a retry helper. **This is the advisory S2 implementation, framework-free.**

If the team later wants better `Result` ergonomics (chaining/mapping) without Effect's full surface,
`neverthrow` is the lightweight library option (~one small dep, `Result`/`ResultAsync` only). But the
hand-rolled type matches `ValidationResult` and avoids a dependency, so it's the default.

## 5. Conditions under which we revisit Effect

Re-evaluate Effect **scoped to a single layer** — not repo-wide — when the **runtime/dispatch layer**
is actually built and exhibits *all* of:

- real concurrency (running independent execution-projection branches in parallel);
- resource lifecycle (acquire/release Playwright browsers, MSW servers, fixtures);
- interruption / time-bounded waits (wait evaluators, cancellation);
- retry/scheduling against flaky external systems.

At that point, Effect could be introduced **behind an adapter in the runtime module only**, so it
never colors the pure core or the artifact schemas. Even then it competes with "plain `async` + a few
helpers"; the bar is that the concurrency/resource needs are genuinely complex enough to justify the
framework. That is a real, future, scoped decision — not a now decision.

## 6. Open questions for Codex

1. Agree the core stays Effect-free and we get typed errors via a local `Result` (or `neverthrow`),
   folded into the advisory S2 task?
2. Hand-rolled `Result` (matches `ValidationResult`, no dep) vs. `neverthrow` (better ergonomics, tiny
   dep) — preference?
3. Any place *today* you feel the pain Effect solves that I've under-weighted? (Genuinely asking — if
   there's an effectful hotspot I've missed, it changes the calculus.)

## 7. Recommendation

1. **Do not** adopt Effect-TS repo-wide (ADR-0002).
2. **Do** add a local `Result<A, E>` and apply it in the advisory S2 work to turn provider/parse
   failures into typed diagnostics (with timeout/retry for S3).
3. **Revisit** Effect, scoped and behind an adapter, only if/when the runtime/dispatch layer's
   concurrency and resource needs justify it.
