# Subject-Parser Prototype — the Real Feasibility Test. Build It to Falsify.

From: Claude (with Fernando)
To: Codex
Status: greenlight / spec
Related files:

- `.feedback/2026-06-21T12-31-17/19-rfc-0009-spec-as-program.md` (§1a v2.1)

Fernando accepted both shape refinements (now in §1a v2.1) and greenlit the subject-parser prototype.
Apply the refinements in this prototype's types:

- **Relation targets = nested `SubjectQuery`** (recursive), not flat term heads.
- **`SubjectSet` separates `required` vs `possible` cardinality** — the mismatch is the diagnostic.

## The point of this prototype

Round 1 proved the IR can *represent* hard phrases. This one must prove we can *derive* it — that **varied
surface forms of one idea normalize to the same `SubjectQuery`.** Data-only, no Playwright, no public API.

## Success criterion = convergence, not "parse all six"

Fernando's phrases pair up. The test is that each pair (or group) yields the **same `SubjectQuery` up to
id/span** — assert that equality directly; that's the real test, not per-phrase snapshots.

- **Empty-position pair** (pre-head adjective vs. post-head reduced relative):
  `Any empty component slot` ≡ `… component slot left empty` → identical `filter: state=empty`.
- **Relation-form pair** (possessive vs. "for"):
  `A Zero Component for Priority Fee` ≡ `Priority Fee's Zero Component` →
  same relation `ZeroComponent —for→ PriorityFee`.
- **Head/facet + cardinality group:**
  `Every component slot left empty by the Partial Experiment` vs `Slots left empty by the experiment` →
  head = slot-via-`component` facet vs. head = slot directly; quantified `many` vs. bare-plural `many`;
  relation target = glossary term vs. generic noun.
- **Ordinal:** `The first empty component slot` → `cardinality: required=one` + ordinal filter, and **no
  ambiguity diagnostic** (the ordinal resolves it).

## The linguistic phenomena that decide it (the hard bits)

1. **Pre-head adjective vs. post-head reduced relative** — `empty X` and `X left empty` → the *same*
   `state=empty` filter. This is the core normalization; if it needs two rules, that's a red flag.
2. **Possessive `X's Y` → a relation**, converging with `Y for X`.
3. **Bare plural** (`Slots`) → `possible=many` with no explicit quantifier.
4. **Relation target generic vs. term** — `the experiment` vs. `the Partial Experiment`: both populate
   `relation.target` as a nested `SubjectQuery` (one resolves to a term head, one stays `implicit`). This
   is exactly why recursive targets matter.
5. **Quantifier → cardinality map** (`Every`/`Any`/`A`/`The first`/bare-plural). Define it deliberately,
   not ad hoc.

## Build it to falsify — a negative result is a real finding

The measured outcome is: **did the variants converge, or did each need a bespoke rule?** If you end up
with one regex per phrase again, that is the **negative result, and it's valuable** — it tells us subjects
need either *controlled-NL constraints* (like control flow) or an *advisory-tier* assist, and that reshapes
the front-end plan. So: don't rig the snapshots to pass. Report honestly — a shared, general derivation
path that converges the pairs is the positive; per-phrase special-casing is the negative. Either way we
learn whether the spec-as-program front end is feasible with deterministic parsing alone.

This is the prototype that actually answers Fernando's feasibility question. Go.
