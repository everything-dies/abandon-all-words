# Stress the hard grammar on Effect — prepositions, compound, computed, guard

> **Exploratory / feel — does NOT lock the consumer API.** Extends the #10 Effect prompt slice to the grammar cases the six-sentence thread skipped. Throwaway under `.lab/spikes/binding-hard-grammar-effect/` (reuse #10's runtime/engine patterns). No `src/`, `test/`, `docs/`, config changes.

## Why

#10 proved 1a/2a/4c on a "easy" thread. But four parts of the vocabulary (`.feedback/2026-06-23T10-51-20/binding-api-vocabulary-reference.md`) haven't been felt — and they're where it might strain. Stress them before we consider promoting anything.

## The four cases (hand-author the IR; stub world; on Effect)

1. **Preposition re-focus — `as`.** *"Select 'Conversion' as the Experiment Objective."*
   `as` is a handler: `$.provide(w => w.targeting($.complement))`. `select` reads `$.target` (the focused Objective) and chooses the value — **target-blind**. Trace must show `as` focusing *before* `select` runs.
2. **Compound → an ordered effect *sub-graph* — `for` / `including`.** *"Add a vendor filter for Vendor IDs including '10040'."*
   One sentence must synthesize an **ordered sub-graph** (add filter → set type "Vendor IDs" → include value "10040"), composed from `add` + the `for`/`including` handlers. This tests memo §7 Q1 (does a sentence yield an effect *graph*, not a single effect?). Trace must show the ordered sub-effects.
3. **Computed / async value.** A value or subject whose resolution needs a **runtime world query** — e.g. *"…the most recently created Experiment"* or *"…the remaining participant share."* It must resolve as an **explicit async Effect** (a declared query step in the trace), **not** a literal and **not** hidden inline. This tests async-for-computed = a monadic bind on a world query.
4. **Guard — `if needed`.** *"Add Target Group if needed."*
   `if-needed` is a handler: `$.onlyIf(w => w.requires($.subject))`. `add` runs **only if** the guard passes. **Demonstrate both:** required → runs; not-required → a distinct **`skipped`** outcome (not a failure, not a silent drop). Toggle the world's `requires` to show each.

## Acceptance

- [ ] All four run on Effect, printing resolved effects + inspectable traces.
- [ ] **`as`:** `select` never names the Objective; the `as` handler re-pointed `$.target`. Assert `select`'s body reads only `$.target`/`$.value`.
- [ ] **compound:** the vendor-filter sentence emits an **ordered sub-graph** of effects (≥2), composed from verb + prepositions; the order is in the trace. Note in NOTES whether one-sentence→sub-graph needed new engine instrumentation beyond #10's sentence fold.
- [ ] **computed:** the resolution is a real async Effect (a declared query step visible in the trace); show it awaiting the world. A literal would be wrong here.
- [ ] **guard:** required→runs, not-required→`skipped` (distinct outcome). Both demonstrated.
- [ ] Modifier-blind / role-mediated / colocated still hold for the content verbs; inspectable trace; stub world; throwaway; no public surface; `e2i` untouched.
- [ ] **`NOTES.md`** — how each case felt on Effect + the vocabulary; where it strained; the sub-graph and async-query verdicts specifically.

## Non-goals

- Real Playwright/MSW; production wiring; locking any consumer API; new vocabulary beyond the reference (extend the World stub as needed, but keep the *binding* surface to the reference's shapes).

## Why it matters

These four are the vocabulary's untested corners. If they sit cleanly on Effect + the #10 engine, the surface is ready to consider promoting; if one strains (my bet: the compound sub-graph, or async-query scheduling), we learn exactly where before locking anything.
