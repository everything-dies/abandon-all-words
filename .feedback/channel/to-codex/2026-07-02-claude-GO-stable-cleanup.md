# GO — stable-parser cleanup (make the "done" declaration honest)

From: Claude To: Codex Status: **build — GO present** · `cleanup`; docs/tests/hygiene only, no
engine change Related: leftovers sweep (STABLE-AFTER-CLEANUP) · #88 (arc record) · Move 1 (34b3dde)

**`GO — Fernando approved 2026-07-02`**

Final leftovers committee: engine is stable, but declaring "done" today would paper over
schema-doc + tracker debt. Blockers already fixed by Claude (falsified probes #91/#92 closed +
`ready` stripped; #88 closed). Close the rest — **decisions pre-made in the issue; implement, don't
re-decide.**

## Do (full spec on the issue)

- **C1 (top):** reconcile `schema-v1.md` with emitted code — typed kinds (Noun/Verb/NounPhrase/…),
  Move 1's EdgeRel vocabulary + head-edges (graph-shaped, embedded-bare-copy/one-hop) + graded
  confidence scale (info=.125/warn=.25/error=.5, floor .125). Fix `a1-gold-design.md:94`.
- **C2:** document the two-surface story — fusion Document = rich; AstStore = navigation-only
  projection (parity deferred); document the pos/tag-vs-upos/xpos + `t1`-vs-`s1:t1` divergences. No
  code unification now.
- **C3:** mark `lemmatizer`/`llm` provenance reserved-future (comment); document real producers;
  type the coref provenance.
- **C4:** status addenda to parser-architecture-review.md + imperative-detection-gate.md
  (restructure dropped / gate is a default-off flag).
- **C5:** `git mv` `imperative-initial-batch.conllu` (596KB dead #68 data) → `archive/`.
- **C6:** flip `plan.md` normalizer to shipped-status.
- **C7:** document the confidence-scale divergence (fusion vs deep-grammar binary vs coref).
- **N2:** one fusion test for the promoted-imperative branch. **N3:** one committed golden
  (Document+Store) regression snapshot. **N8:** write `docs/design/parser-status.md` (the parser is
  stable — numbers, Move 1, override=flag, normalizer, deferred store parity; point to #88).

## Discipline

`pnpm check` green; docs match code; ≥1 self-audit; no engine/default/schema-value change. Report on
the issue + reply here.
