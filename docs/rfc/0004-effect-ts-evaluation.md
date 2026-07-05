# RFC-0004: Effect-TS Evaluation

> [!WARNING] Superseded / historical — see [docs/design/redesign.md](../design/redesign.md) for the
> current product model. This RFC remains as design history only.

Status: Accepted Direction

## Summary

Do not adopt Effect-TS repo-wide. AAW's core is pure, synchronous, deterministic data
transformation, which Effect does not improve enough to justify framework weight, ceremony, and a
new contributor learning curve.

The useful part is typed errors at effectful boundaries. Capture that with a local
`Result<Success, Failure>` type and apply it first to advisory provider failures.

## Why Not Repo-Wide

- `tree.sectionize`, `terms.index`, `classification.from`, and the planned resolution fold are pure
  transforms over data.
- The core invariant is same inputs, same outputs, stable hashes.
- Wrapping those functions in an effect framework adds ceremony without making them more correct.
- Repo-wide Effect would reopen settled choices: Valibot behind a schema boundary, shared schema
  primitives, the existing validation-result idiom, and the current functional TypeScript style.
- The current effectful surface is small: file IO and advisory `fetch`.

## What To Use Instead

Use a local result type for typed failures:

```ts
export type Result<Success, Failure> = { ok: true; value: Success } | { ok: false; error: Failure };
```

This matches the existing validation-result style and does not add a dependency.

## Advisory S2

The first use should be advisory S2: provider and parse failures become typed errors that map to
diagnostics instead of uncaught throws.

Candidate advisory errors:

- provider unavailable;
- model missing;
- timeout;
- malformed response;
- schema invalid;
- output rejected;
- remote egress disallowed.

The adapter should avoid dumping raw provider response bodies into diagnostics or CI logs.

## Revisit Trigger

Re-evaluate Effect only if the future runtime/dispatch layer develops all of:

- real concurrency;
- resource lifecycle for Playwright, MSW, fixtures, or adapters;
- cancellation and time-bounded waits;
- retry/scheduling against flaky external systems.

Even then, Effect should be scoped to that runtime module behind an adapter, not adopted as a
repo-wide foundation.
