# Binding Runtime Spike: Effect

## Run

```sh
npm run build
node dist/.lab/spikes/binding-runtime/effect/run.js
```

## What this proves

- `WorldService` is a real Effect `Context.Tag`, so bindings that read the world carry it as an
  environment requirement.
- `given` rewrites the world for its descendant with `Effect.provideService(...)`.
- The same assertion runs with and without `given`; the trace shows the descendant resolving against
  `mocked` vs `plain` world.

## Ergonomics

Effect makes the world channel explicit and typed: reaching for `WorldService` is visible in the
effect type. The `given` move is clean because it can locally provide a different service to a
descendant program.

The leak is ceremony: `Context.Tag`, the environment type parameter, and `Effect.gen` are visible
even in this tiny spike. That ceremony buys a real capability: environment requirements are tracked
by the runtime instead of by convention.

## Error and scheduling story

Typed errors and scheduling would come from Effect if this grew beyond the spike. This sample only
uses the success channel, but the shape leaves room for `Effect<A, E, R>` without changing the
binding model.

Runtime plumbing: `runtime.ts` is 99 lines and contains the world service, abstract denotations, and
helper constructors. The three binding files are 35 lines total. The binding files stay small; the
runtime ceremony is concentrated.
