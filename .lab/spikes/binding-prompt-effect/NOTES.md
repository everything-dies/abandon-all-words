# Binding Prompt Effect Spike

## Run

```sh
npm run build
node dist/.lab/spikes/binding-prompt-effect/run.js
```

## Scope

Throwaway / feel-only. This realizes the provisional vocabulary on Effect for one six-sentence
thread. It does not lock consumer API anatomy, loader/config shape, public IR, or production
execution semantics.

## What the run demonstrates

- **1a modifier-blind content:** `exist` is implemented as `subject.present()`. It never reads
  negation or seed mode. The world has already been shaped by `given`, `no`, and `named`, so
  `present()` seeds an absent Standard Experiment.
- **2a state rides forward:** `create` produces a Standard Experiment record and asks the world to
  carry `referent("experiment")` forward. Later sibling `Activate the experiment` and later-section
  `Save the experiment` both resolve through that referent.
- **Failure case:** the entrypoint also runs a missing-Create variant. `Activate the experiment` and
  `Save the experiment` fail loud with `world.referent.missing`, proving the referent is not faked
  by the term binding.
- **4c role mediation:** `contain` asks only for `subject.as("container")`; the Standard Experiment
  term maps that role to a list. The verb never names a selector or term-specific resource.
- **handler-before-content:** traces show `given`, `no`, and `named` before `exist`, and `named`
  before `create`.

## Effect verdict for 2a

Effect's `provideService` is clean for downward handler-before-content shaping: `given`, `no`, and
`named` are natural as local environment rewrites around descendant content.

Sibling-forward state does **not** come from Effect automatically. The spike needs an explicit
engine fold over sentences: each sentence returns `nextWorld`, and the engine provides that world to
the next sibling/section. That does not fight Effect, but it is definitely AAW instrumentation
layered on top of Effect. Effect keeps binding bodies from manually passing `world`; AAW still owns
the sequence fold and per-field merge policy.

## Where types get heavy

- The inspector wrappers (`given`, `no`, `named`) carry the same environment type ceremony as #9.
- Binding functions returning `Effect<ActionResult, BindingError, WorldService>` are readable, but
  the helper types are necessary once failures and forward state are explicit.
- The failure path is clearer than a hand-rolled reader would be: missing referents are typed Effect
  failures and are rendered by the engine as sentence outcomes.
