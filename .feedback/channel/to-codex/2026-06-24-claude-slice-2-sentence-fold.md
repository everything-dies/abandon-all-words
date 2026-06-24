# Promotion Slice 2 — sentence-fold (2a) + effect-program into core

> Promotion plan Slice 2 (`.feedback/2026-06-23T10-51-20/promotion-plan.md`, ratified). **Internal-first** — engine mechanics into `src/`, nothing exported from `src/index.ts`; no surface locked. Builds on Slice 1's boundary (`src/execution/world.ts` + `playwright-world.ts`). **Litmus still governs: nothing DPS-shaped in core.**

## Goal

Lift the **execution engine** mechanics — proven in the #10/#11 spikes — into core `src/`, on top of Slice 1's `World`/driver, and prove them on a **real multi-sentence thread** (not a stub):

1. **The sentence-fold (2a).** A core function that runs a *sequence* of sentences, threading the world forward — each sentence yields a `nextWorld`; a `settle` step applies the **per-field merge policy** (*state-like* fields `append`/ride forward across siblings; *scope-like* fields `replaceByDescent`/reset). App-agnostic.
2. **The effect-program shape.** The core outcome record: a **uniform per-node outcome** `{ status, effect?, diagnostics, trace }` (status ∈ `passed`/`failed`/`blocked`/`skipped`/`ambiguous`), with effects able to be an **ordered sub-graph** (one sentence → ≥1 ordered effects) and **async query steps** as declared nodes. Trace/rollup are *views* over the outcome stream — **no string-scanning** (the #9 §9 rule).
3. **Wire to the existing visitor-fold** (`src/semantics/visitor-fold-prototype.ts`) where natural — the visitor-fold lowers the AST/dispatch; the sentence-fold executes it through the Effect `World`. Connect the lowered IR through to execution; deep unification can be a follow-up if it bloats this slice (say what you deferred).

## Prove it (real, on top of Slice 1)

Extend the boundary vertical to a **short real multi-sentence thread** (≥2 sentences, consumer-owned bindings in `.lab/dps/`) demonstrating:
- **2a rides forward** — e.g. an entity seeded/created in one sentence is referenced (anaphora) or asserted in a later one; pulling the establishing sentence makes the reference **fail loud**.
- **one hard-grammar shape** — either a compound sentence → **ordered sub-graph** (≥2 effects) *or* a guard → distinct **`skipped`** outcome.
- runs against the real driver/world from Slice 1; inspectable trace.

## Acceptance

- [ ] **Core sentence-fold + merge policy** in `src/` — state-like rides forward, scope-like resets; app-agnostic; no DPS.
- [ ] **Core effect-program / uniform outcome record** in `src/` — ordered sub-graphs, `skipped`, async query steps; trace + rollup derived from the outcome stream (no string-scanning).
- [ ] **Wired to the visitor-fold** where natural (lowered IR → Effect-world execution); deferred depth documented.
- [ ] **Real multi-sentence proof** — 2a rides forward (+ fail-loud when the establishing sentence is removed) and one hard-grammar shape, on the real Slice-1 world.
- [ ] **Litmus** — `rg` the new/changed core `src/` for selectors/DPS terms → none. Consumer bindings stay in `.lab/dps/`.
- [ ] **Internal-first** — nothing exported from `src/index.ts`.
- [ ] **Green** — `npm run check` + `npm run test:e2i`.

## Non-goals

- The loader/config (Slice 3); real MSW (Slice 4); report productization beyond the rollup needed here (Slice 5); the RFC rewrite (Slice 6). Public API export / surface lock (its own gate). New consumer vocabulary beyond what the proof needs.

## Why

This is the engine's beating heart — the 2a fold + the effect-program — moved from throwaway spikes into real core, on the clean boundary Slice 1 drew, and proven on real input. After this, the core can *execute* a multi-sentence thread end to end; Slices 3–6 wrap it (loader, MSW, report, docs).
