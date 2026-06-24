# Step 03 — Build contract (prototype → real grammar in `src/`)

**Goal:** turn the validated prototype into a real, tested, owned grammar in `src/`, under a contract
that's explicit enough for Codex to implement and for the schema to be gated by Fernando.

**Why now:** the [prototype](../prototype/) arc settled the strategic questions with evidence —
*deep typed AST is feasible*; *an owned deterministic grammar is the engine* (it beats the bridge on
the core register **98–100% vs 96%** and on the tail **82% vs 72%**, in-process/fast/auditable); *the
bridge's only niche is morphology*. So this is no longer a prototype question — it's an implementation
one, and implementation needs a contract.

**Note on the "shape" fork** (the original step-03 question — CCG vs HPSG/AVM vs UD): we answered it
**empirically rather than by derivation.** The prototype validated a working **constituency-style
typed tree** — clauses → phrases → words, with typed *role* edges and attributes — that demonstrably
carries the binding grammar (mood/mode, polarity, frames, attachment, naming, guards, anaphora). That
shape is the schema below. The formal three-way derivation is moot for the build; if a future
construction resists this shape, we revisit.

**Documents**

- [`ast-schema.md`](ast-schema.md) — **the owned AST schema (v0), the contract Codex builds *into*.**
  This is a **consumer-facing surface — it needs Fernando's sign-off before it locks.**
- [`roadmap.md`](roadmap.md) — the construction roadmap: tracer-bullet slices (core register first,
  then the tail), each a working parser increment + an extension of the **ratified** gold + tests.

**The build rules (carried from the foundations):**
- **Owned & deterministic.** Parser lives in `src/`, no parser bridge; a tiny lemmatizer is the only
  external help, and even that is in-process.
- **Gold-gated.** Every slice ships with ratified gold (mine, not draft probes) and tests; a slice
  isn't done until its gold passes in CI. The gold is the precision gate.
- **Fail-loud.** Unmodeled input produces diagnostics / low confidence, never a confident-but-wrong
  tree (see schema `confidence`/`diagnostics`).
- **Roles:** Claude drafts/owns the schema + gold + roadmap and reviews; Codex implements in `src/`
  under the schema contract; Fernando gates the schema shape.

**Status:** schema mostly settled, but a concurrent Codex schema-gate review caught a coordinate-
invariant bug (fixed) + two design calls — **predicate granularity** and **frame roles** — that touch
the consumer surface. **The Slice-1 GO is paused** pending Fernando's two rulings. Clear fixes are
applied to the schema; Slice 1 resumes (gold re-ratified if frame roles change) once they settle.
