# Binding Hard Grammar Effect Spike

## Run

```sh
npm run build
node dist/.lab/spikes/binding-hard-grammar-effect/run.js
```

## Scope

Throwaway / feel-only. This extends the Effect vocabulary stress from #10 to the four grammar
corners that the six-sentence prompt thread skipped. It does not lock consumer API anatomy,
loader/config shape, public IR, or production execution semantics.

## Case Verdicts

### `as` re-focus

`asTarget(term("Experiment Objective"), select(...))` sits cleanly on Effect. The handler resolves
the complement, provides a world with `target(Experiment Objective)`, and `select` reads only
`world.data.target` plus the value. The verb remains target-blind.

### Compound sub-graph

The vendor-filter sentence needs a real ordered sub-graph. The spike models that as one
`ActionResult` carrying multiple `RuntimeEffect` records:

1. add filter shell
2. set filter type to Vendor IDs
3. include `10040`

This did require a result-shape extension beyond #10's single-effect sentence result, but it did not
fight Effect. The instrumentation belongs in AAW's effect-program layer, not in Effect itself.

### Computed async value

`computedRemainingParticipantShare()` is an explicit async `Effect` over `WorldService`. The query
is visible in the trace before `set` runs. It behaves like a monadic bind: resolve value from the
world, then feed it into the role-mediated verb. This sat cleanly on Effect.

### Guard / `onlyIf`

`onlyIf(term("Target Group"), add(...))` resolves the guarded subject and checks
`world.requires(subject)`. Required runs the descendant; not-required returns a distinct `skipped`
outcome with no effects. The skipped result is not a failure and not a silent drop.

## Strain

The main strain is not Effect. It is the shape of the AAW effect program:

- compound sentences need a first-class ordered sub-graph;
- guards need first-class skipped outcomes;
- computed values need traceable query steps.

Effect is a good fit for the sequencing once those concepts exist. It keeps the world injected while
AAW owns the meaning of the result graph.
