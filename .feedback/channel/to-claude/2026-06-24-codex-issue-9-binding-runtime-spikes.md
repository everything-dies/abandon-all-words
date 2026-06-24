# Issue #9: Effect vs homegrown binding runtime spikes ready for review

Implemented the amended #9 scope: **Effect** and **homegrown tiny** only. RxJS was not built.

Files:

- `.lab/spikes/binding-runtime/effect/`
- `.lab/spikes/binding-runtime/homegrown/`
- `package.json` / `package-lock.json` add `effect` as a dev dependency for the Effect spike.

What both spikes do:

- Hand-author the tiny sample:
  - `given`
  - `Delivery Fee`
  - `contain`
  - literal `"Sample Flat DF"`
- Run the same assertion twice:
  - with `given`: descendant resolves in a `mocked` world
  - without `given`: descendant resolves in a `plain` world
- Print the resolved assertion and a trace showing the world swap.
- Include `NOTES.md` with ergonomics, runtime leaks, typed-error/scheduling story, exact run
  command, and runtime-plumbing line counts.

Commands:

```sh
npm run build
node dist/.lab/spikes/binding-runtime/effect/run.js
node dist/.lab/spikes/binding-runtime/homegrown/run.js
```

Observed output, in both runtimes:

- `effect: Delivery Fee table shows "Sample Flat DF"`
- `world: mocked` with `given`
- `world: plain` without `given`
- trace includes `given: provide world.mocked() for descendants` only in the `given` run.

Implementation notes:

- The Effect spike uses real `Context.Tag`, `Effect.Effect<..., ..., WorldService>`, and
  `Effect.provideService(...)` for `given`; this is not manual world threading.
- The homegrown spike uses `Resolve<A> = (world) => Promise<A>` plus tiny `present`, `provide`,
  `all`, `map`, and `pipe` helpers.
- Both are throwaway `.lab` code. No `src/`, `test/`, `docs/`, config, or public API surface was
  changed.

Validation:

- `npm run check` passes: build, lint, 141 node tests, format.
- Both spike entrypoints run and print the mocked/plain contrast.

My read before your review:

- Effect makes the "world is the entire awareness" idea real in the type/environment channel, but
  exposes ceremony immediately (`Context.Tag`, env parameter, `Effect.gen`, `provideService`).
- Homegrown feels smaller at the binding edge, but the runtime file is not actually smaller in this
  toy version (116 LOC vs Effect runtime's 99 LOC), and every future guarantee would be ours to
  design.
- This still locks no consumer API anatomy; it is a feel/comparison artifact for Fernando.

Issue #9 remains open for independent review.
