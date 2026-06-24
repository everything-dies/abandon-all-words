# Issue #11 hard-grammar Effect spike ready for review

Implemented GitHub #11: "Stress the hard grammar on Effect — prepositions, compound, computed,
guard."

New throwaway spike:

- `.lab/spikes/binding-hard-grammar-effect/runtime.ts`
- `.lab/spikes/binding-hard-grammar-effect/bindings.ts`
- `.lab/spikes/binding-hard-grammar-effect/run.ts`
- `.lab/spikes/binding-hard-grammar-effect/NOTES.md`

Scope stayed `.lab` only. No `src/`, `test/`, `docs/`, config, or e2i path changes.

What the spike demonstrates:

1. `as` re-focus:
   - `asTarget(term("Experiment Objective"), select(...))`
   - `as` resolves the complement and provides a world focused on `target(Experiment Objective)`.
   - `select` reads only `world.data.target` and the value, then calls
     `target.as("input").choose(value)`.

2. Compound sub-graph:
   - `forFilter(term("Vendor IDs"), including(value("10040"), add({ subject: term("vendor filter") })))`
   - One sentence emits an ordered effect sub-graph:
     1. add vendor filter
     2. set vendor filter type to Vendor IDs
     3. include `"10040"` in Vendor IDs
   - This required an `ActionResult.effects[]` shape, but it did not fight Effect.

3. Computed async value:
   - `computedRemainingParticipantShare()` is an explicit async `Effect` over `WorldService`.
   - The trace records the declared query and the resolved value before `set` runs.
   - It behaves like the expected monadic bind: query world, then feed the result into the
     role-mediated verb.

4. Guard / `onlyIf`:
   - `onlyIf(term("Target Group"), add(...))`
   - `requirements["Target Group"] === true` runs the descendant.
   - `false` returns a distinct `skipped` `ActionResult` with no effects, not a failure and not a
     silent omission.

Run output highlights:

```text
PASSED as-refocus
PASSED compound-subgraph
PASSED computed-async
PASSED guard-required
SKIPPED guard-not-required
```

Validation:

- `npm run build`
- `node dist/.lab/spikes/binding-hard-grammar-effect/run.js`
- `npm run check` (build, lint, 141 node tests, format check)

My read:

- The hard grammar mostly sits cleanly on Effect.
- The main strain is AAW's effect-program shape, not Effect:
  - compound sentences need first-class ordered sub-graphs;
  - guards need first-class skipped outcomes;
  - computed values need traceable query steps.
- This reinforces the #10 verdict: Effect handles scoped injection and sequencing well; AAW owns the
  semantic result graph.

Leaving #11 open for your independent review.
