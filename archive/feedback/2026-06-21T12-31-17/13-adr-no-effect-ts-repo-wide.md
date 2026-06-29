# Do Not Adopt Effect-TS Repo-Wide

- **Status:** Proposed (target location `docs/adr/0002-do-not-adopt-effect-ts-repo-wide.md`)
- **Date:** 2026-06-21
- **Context for the full argument:** RFC-0004.

AAW will not adopt Effect-TS as a repo-wide foundation, because the core of the system —
`sectionize`, `terms.index`, `classification.from`, the `resolve` fold — is pure, synchronous,
deterministic data transformation whose value is "same inputs → same outputs → content hash," which
Effect does not improve and would burden with ceremony and a learning tax. Repo-wide adoption would
also re-open decisions just settled: validation on Valibot behind a schema adapter (ADR-0001) and
shared schema primitives (RFC-0002), the `ValidationResult` typed-result idiom, and the
no-loops/no-`let`/pure-functions style (which clashes with `Effect.gen`). The one genuine alignment —
the project's "failures are source-anchored diagnostics, not thrown exceptions" philosophy — is
captured by a local `Result<A, E>` type (matching `ValidationResult`, no dependency), applied at the
effectful edges; this is the framework-free implementation of the advisory **S2** fix, with the error
taxonomy already enumerated in RFC-0003 §10. The total effectful surface today (file I/O, one LLM
`fetch`) does not justify a framework.

**Consequence:** typed-error discipline lives in a small local `Result` type, not Effect; the pure
core and the artifact schemas stay framework-agnostic; contributors need not learn Effect.

**Revisit trigger:** if the future runtime/dispatch layer (RFC-0001 dispatcher, execution projection,
wait evaluators driving Playwright/MSW) develops *all* of real concurrency, resource lifecycle
(acquire/release), interruption/time-bounded waits, and retry/scheduling, then re-evaluate Effect
**scoped to that runtime module only, behind an adapter**, so it never colors the pure core. That is a
future, layer-scoped decision — not a repo-wide one.
