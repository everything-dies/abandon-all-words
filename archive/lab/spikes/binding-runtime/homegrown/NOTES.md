# Binding Runtime Spike: Homegrown Tiny

## Run

```sh
npm run build
node dist/.lab/spikes/binding-runtime/homegrown/run.js
```

## What this proves

- `Resolve<A> = (world) => Promise<A>` is enough to model the same tiny sample.
- `given` is just `provide(w => w.mocked())`, so the descendant sees a different world.
- The trace distinguishes `mocked` and `plain` runs the same way as the Effect spike.

## Ergonomics

The binding surface is smaller and easier to read than the Effect version. There is no visible
environment type, no `Context.Tag`, and the world-changing move is one small combinator.

The leak is that every guarantee is ours to invent. Typed errors, interruption, structured runtime
requirements, scheduling, and diagnostics are conventions until the tiny runtime grows those
features. The surface feels clean because it is underpowered.

## Error and scheduling story

This spike has no typed error channel and no scheduler. Both could be added, but each addition would
be another framework feature to design, test, document, and keep inspectable.

Runtime plumbing: `runtime.ts` is 116 lines and deliberately readable. The three binding files are
25 lines total. The homegrown argument is not fewer lines in this toy version; it is that every line
is ours and directly inspectable.
