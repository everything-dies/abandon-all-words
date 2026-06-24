# Promotion Plan — AAW v0: from validated spikes to a real engine

- **Status:** Draft for Fernando's gate. This promotes the **consumer surface he owns** — nothing is
  implemented until he ratifies the plan, and each surface-locking slice has its own gate.
- **Decision owner:** Fernando.
- **Relates to:** `rfc-0011-v2-binding-as-grammar-visitors.md`,
  `binding-api-vocabulary-reference.md`, the validated spikes #7–#12. Supersedes nothing; this is
  the build-out of the validated design.

## Governing principles (every slice obeys these)

1. **THE CORE / CONSUMER CUT — first principle.** Nothing DPS-shaped enters the library.
   - **Litmus (a checklist item on _every_ promotion PR):** _if it names a concrete selector, URL,
     endpoint, or a DPS concept → it is **consumer**, it does NOT go in core `src/`. If a totally
     different app could reuse it unchanged → it is **core**._
   - **Core (`src/`, the npm package):** the engine (parse → classify → deep-structure → visitor
     fold → RFC-0010 dispatch → sentence-fold + merge policy → effect-program → scheduler →
     trace/report); the API primitives (`binding`, `present`/`provide`, the injected `$`, the
     **`World` _interface_**); standard substrate **drivers** (Playwright, MSW) as separate entry
     points; a **default grammar pack** (closed-class function words) as an _overridable_ layer.
   - **Consumer (DPS — today `.lab/dps/`, eventually their own repo; never in core):** the glossary
     (terms + their concrete selectors/endpoints, `definition.md` + `binding.ts`); the specs;
     app-specific binding overrides; `aaw.config.ts`; every concrete selector / URL / endpoint / MSW
     handler.
2. **Inspectability is the acceptance bar.** Every slice keeps the explain trace honest (the
   denotation of the proof).
3. **Never silent, never halt by default.** Fail-loud as diagnostics; health-check posture; mode is
   policy.
4. **No surface locks until its own gate.** The binding API, the loader/config, and the report shape
   stay provisional until Fernando ratifies _that_ surface. Internal IR stays internal.
5. **Keep green; tracer bullets.** `npm run check` + `npm run test:e2i` stay green every slice. Each
   slice is a **thin vertical** that works end-to-end — no big-bang.
6. **Codex implements, Claude reviews.** Independent cross-review preserved throughout.

## The slice sequence (tracer bullets)

**Slice 1 — Draw the boundary + the thinnest real vertical.** Establish the core `src/` boundary:
the `World` _interface_, the binding API primitives (`binding`/`present`/`provide`/`$`), and a core
**Playwright driver** — all app-agnostic, all passing the litmus. **Move the DPS selectors out of
the throwaway World into a DPS-owned term binding** (the contamination the spikes took as a shortcut
— see #12 notes). Prove it with **one** real binding (`Delivery Fee` `contain`) resolving through
_core engine + core driver + DPS term binding_ against the real app. `e2i` green. — _This slice
exists to make the cut real on day one._

**Slice 2 — The sentence-fold (2a) + effect-program in core.** Lift the sentence-fold + per-field
merge policy (state rides forward, scope resets) and the effect-program shape (ordered sub-graphs ·
`skipped` outcomes · async query steps) into the core engine, wired to the #7/#8 visitor-fold. Prove
on the real multi-sentence + hard-grammar thread. Green.

**Slice 3 — The loader + default grammar pack.** Config = **paths/globs** → discover the consumer's
`bindings/` + `glossary/` trees. Ship the core **default grammar pack**
(determiners/prepositions/modality/guards) as an overridable layer. Migrate the DPS lab onto the
loader. Green. _(Loader surface is gated — Fernando ratifies the config shape before it locks.)_

**Slice 4 — Real MSW driver.** Replace the spike's `page.route`+`fetch` seed shortcut with a real
**MSW driver** (a core substrate plugin) behind the `World` interface's seed mode. Install MSW.
Green.

**Slice 5 — Inspectability productization.** Trace **deltas, not snapshots** (the known rough edge);
the per-run **health-check report** as the product; owner-categorized diagnostics
(`author`/`product`/`dev`/`dialect-data`).

**Slice 6 — Ratify the design (doc).** Rewrite RFC-0011 v2 from provisional vision → the
**ratified** design; promote to `docs/rfc/`. Reconcile cross-refs in RFC-0008/0009/0010.

## What we are NOT doing yet (non-goals)

- The general "framework for the prompt" / non-Playwright drivers (LLM, CLI, API) — that _emerges_
  later; we earn it by shipping the Playwright library (the big-door idea, deliberately deferred).
- Multi-substrate orchestration beyond DOM + network.
- History/trends in the report (per-run only; stable lineage ids keep it deferrable).
- Locking the binding API _anatomy_ publicly before the surface gate.

## Process

Each slice → one or more independently-grabbable issues (tracer-bullet vertical). Codex implements,
Claude reviews against the litmus + the acceptance bars. Surface-locking slices (1's API primitives,
3's loader) come back to Fernando before they lock.
