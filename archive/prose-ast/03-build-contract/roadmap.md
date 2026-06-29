# Construction roadmap — tracer-bullet slices

Each slice is a **vertical tracer bullet**: a working parser increment in `src/` + an extension of the
**ratified** gold (mine, replacing the prototype's draft probes) + tests, gated by its gold passing.
Order is by value and dependency; each builds on the last. Prototype scores (against draft/ratified
gold) shown as the target to match or beat.

## Contract details (refinements adopted from Codex, 2026-06-24)

- **Ratified gold = exact typed nodes + source spans.** The production gold pins the *expected
  `ASTNode` structure* (kinds, role edges, attrs) **and exact document spans (round-trip)** — not the
  prototype's fact-strings, and explicitly **not** the spike scorers' `augmentFacts` string
  heuristics. The acceptance gate must not depend on scorer-side string matching. (`prototype/gold.json`
  is the assertion-shaped seed; productionize it to exact-node+span expectations.)
- **Verb frames are lexicon *data*, not parser branches.** A declarative table `verb → { prep → role }`
  (`set → {to: target}`, `select → {as: focus}`, `return → {to: target}`, …) that the parser consumes.
  This keeps the load-bearing frames inspectable and extensible without touching parser control flow.
- **First slice is consolidated** (per Codex): Slices 0+1+2 below ship as **one** coherent vertical —
  skeleton + core imperatives + frames + the tiny lemmatizer — then the tail is added one construction
  at a time, ordered by measured impact: **value-lists → multi-clause → conditionals → temporal →
  passive/copular → table-row.**

## Slice 0 — skeleton, schema & the coordinate seam
Markdown → statements (reuse `tree.sectionize`) → parser → `prose-ast/v0` AST → serialize. Wires the
[schema](ast-schema.md), the coordinate map, `diagnostics`/`confidence`/`provenance`. **Per Codex:
prove the source-coordinate seam FIRST, with fixtures — inline links, inline code, tables, nested
lists, and a multi-sentence list item — establishing source-enclosure (`span`) + rendered mapping
(`sourceRanges`), not just parser serialization.** No grammar yet beyond a `Statement` passthrough.
**Gate:** leaf round-trip on source-literal leaves + correct `sourceRanges` on markdown-crossing nodes,
across all fixtures.

## Slice 1 — core imperatives
`open/choose/activate/save` + object `NounPhrase` (determiner, multiword head, anaphora). **Gate:**
the core imperative facts (prototype: 100%).

## Slice 2 — verb frames
`set ⟨field⟩ to ⟨value⟩` (→ `target`), `select ⟨x⟩ as ⟨focus⟩` (→ `focus`); object NP stops before the
frame prep, incl. nested PPs. This is the attachment fix. **Gate:** the `Set … to` / `Select … as`
gold (prototype: 98–100%, beats bridge).

## Slice 3 — existence & assertion
`ExistentialClause` (±`no`, `named`), `DeclarativeClause` with a single `Predicate` node
(`family ∈ {existence, appear, contain}` + `lemma`), `GerundClause` subject + `Modality`
(expected→succeed). **Gate:** the assertion gold.

## Slice 4 — naming, adjuncts, guards
`create … named "X"`, `add … for … including …` (noun adjuncts stay under the object — the
argument-vs-adjunct ruling), `… if needed` guards. **Gate:** naming/adjunct/guard gold.

## Slice 5 — conditionals
`If A, then B` / `Unless A, B` → `ConditionalClause{antecedent, consequent}`. **Gate:** conditionals
gold (prototype tail: cheap rules lifted this 0→partial; ratify the target).

## Slice 6 — multi-clause segmentation
Split on `and`/`then`/sentence-boundary → a `Statement` with multiple `clause` edges. **Gate:**
multi-clause gold (prototype tail: 44→100%).

## Slice 7 — value-lists
Coordinated quoted values (`"a", "b", and "c"`) → multiple `value` nodes. **Gate:** value-list gold
(prototype tail: 60→100%).

## Slice 8 — tail predicates & negation
copular/passive (`is active/saved/shown`, `remains X`), negation variants (`not active`, `Do not …`).
**Gate:** passive/negation gold.

## Slice 9 — temporal wrappers
`Within …,` / `After …,` → `TemporalClause`. **Gate:** temporal gold.

## Slice 10 — morphology (the bridge's only niche)
A tiny in-process lemmatizer (lookup + simple rules) for `save`/gerunds/etc. — `provenance:
"lemmatizer"`. **Gate:** the lemma facts the deterministic grammar can't get (e.g. `save` not `sav`).

---

## After the roadmap

- **Coverage tracking.** A standing precision harness over the ratified gold; each slice can only
  raise the aggregate, never lower it (the `01-current-state` baseline is the floor).
- **The residual.** Whatever genuinely resists slices 1–10 (rare, by the tail evidence) is the only
  candidate for an LLM/bridge escape hatch — a typed, inspectable, `provenance: "llm"` effect at the
  boundary, gated and confidence-marked. Not in scope until something actually needs it.
- **Issues.** This roadmap can be cut into independently-grabbable issues (one per slice) when we move
  to execution.
