# Runnable Effect slice of the experiment prompt (feel the real bindings execute)

> **Exploratory / feel — does NOT lock the consumer API.** Realizes the provisional binding
> vocabulary on Effect so Fernando can watch the real bindings resolve. Throwaway under
> `.lab/spikes/binding-prompt-effect/`. No `src/`, `test/`, `docs/`, or config changes. Builds on
> the #9 Effect spike (World as `Context.Tag`, `given` via `provideService`).

## Why

We've confirmed Effect as the runtime (#9). Now we want to feel the **vocabulary**
(`.feedback/2026-06-23T10-51-20/binding-api-vocabulary-reference.md`) execute on a real thread of
the experiment prompt — and stress the three mechanisms it depends on, above all **2a** (state rides
forward across siblings), which is the one Effect doesn't give for free (its `provide` is lexically
downward; sibling-forward threading is engine instrumentation we must add).

## The slice — six sentences forming one coherent thread

```
## Starting point
- There is no Standard Experiment named "DF Elasticity AB Test".
## Experiment configuration
- Create a new experiment named "DF Elasticity AB Test".
- Set Experiment Hypothesis to "Lower Delivery Fee improves conversion".
- Activate the experiment.
## Save result
- Save the experiment.
- The Standard Experiment list contains "DF Elasticity AB Test".
```

Hand-author the IR (sections → sentences → particles, each particle tagged with its binding + role:
scope / determiner / modifier / verb / term). World is a **stub** (extend #9's): `seedMode`,
`negated`, `withReferent/referent`, `calling` (named), `entity`, action verbs
`present/create/set/on/save/shows`, and `.as(role)`. No real Playwright/MSW.

## Bindings to realize (bodies are in the vocabulary reference — realize them on Effect)

Handlers: `given` (seed mode), `no` (negated), `named` (calling), `the` (referent). Content:
`exist`, `create` (acts **and** `provide`s the referent forward), `set`, `activate`, `save`,
`contain`. Terms: `standard-experiment` (`.as("container")`→list, `.as("entity")`→form),
`experiment-hypothesis` via `terms/_any`.

## Acceptance

- [ ] **Runs on Effect, prints resolved effects + a trace** for all six sentences (seed-absent ·
      create · set · activate · save · assert-contains).
- [ ] **1a — content is modifier-blind.** `exist` is just `$.subject.map(t => t.present())`; _"There
      is no…"_ seeds the entity **absent** purely because `given`+`no` shaped the world. Assert
      `exist`'s body never reads negation/seed-mode.
- [ ] **2a — referent rides forward across siblings AND across sections (the headline).** `Create`
      provides `referent("experiment")`; _"Activate the experiment"_ (a later sibling) and _"Save
      the experiment"_ (a later **section**) both resolve `the` to it. **Demonstrate the failure
      too:** remove `Create` → `the experiment` **fails loud** (no referent). The trace must show
      the referent _provided by Create_ and _consumed_ by the later sentences. **In `NOTES.md`,
      report honestly whether threading state forward across siblings fought Effect's downward
      `provide` or sat cleanly on top** — this is the main thing we're testing.
- [ ] **4c — role-mediated.** `contain` requests `$.subject.as("container")`; `standard-experiment`
      maps `container`→list; neither names the other's domain. The seed (sentence 1) and the
      assertion (sentence 6) meet on the same entity.
- [ ] **handler-before-content composition** — a content word's inspectors have reshaped its world
      before it runs (show the order in the trace).
- [ ] **`given` seed mode persists** — the entity seeded in Starting point is what sentence 6
      asserts against (the mock registered under `given` is still there in Save result).
- [ ] **Stub world; throwaway; no public surface; `e2i` untouched.**
- [ ] **`NOTES.md`** — how the vocabulary felt at this scale on Effect; where the types got heavy;
      and the 2a-on-Effect verdict above.

## Non-goals

- Real Playwright/MSW execution; the full 14-sentence prompt (six is enough to exercise the
  mechanisms); production wiring; locking any consumer API; new vocabulary beyond the reference.

## Why it matters

This is the first time the **authored vocabulary** runs end-to-end on the chosen runtime, on a real
thread of the prompt — and it answers the one open feasibility question (sibling-forward state on
Effect). If 2a sits cleanly, the dream API is buildable; if it fights Effect, we learn exactly
where, cheaply.
