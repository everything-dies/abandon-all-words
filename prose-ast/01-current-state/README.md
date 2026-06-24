# Step 01 — Current state

**Goal:** establish a measured, reproducible baseline of what AAW's parser produces *today*, so
that "make the parser deeper" is anchored to evidence rather than vibes.

**Documents**

- [`the-gap.md`](the-gap.md) — the analysis: today's `grammar.analyze` output for the north-star
  prompt, the per-sentence capture table, and the precise gap to the [charter](../README.md).
- [`examples/`](examples/) — the running prompt (`standard-experiment.spec.md`), a reproduction
  script (`dump-current-ast.mjs`), and the checked-in AST evidence (`generated/…grammar.json`).

**Outcome (carried into [step 02](../02-foundations/)):** the current artifact is a shallow keyword
*tagger*, not a parser — lossy (determiners, polarity, modality, prepositions, guards, roles all
vanish), inconsistent (headings become actions, verbs swallowed into nouns, proper-names
double-counted), and its 5-tag node vocabulary (`fragment|sentence|operation|term|value`) is too
poor to *represent* the target tree even with perfect analysis. Hence the need for a real category
system — which is what step 02 goes looking for.

## Appendix - Codex grilling comments (2026-06-24)

> [!NOTE]
> This step is valuable because it is evidence-backed. Keep that property strict: every future claim
> about improvement should point to a regenerated artifact, a checked-in fixture, and a visible diff
> against this baseline.

> [!WARNING]
> Be precise about what failed. The old `grammar/v0` artifact failed as a grammar artifact, but the
> current AAW spine already has `surface/v0`, `tree/v0`, term indexing, classification, and eval.
> Calling the whole parser "a keyword tagger" would contradict the repo's parsing-strategy docs.
> The sharper claim is: `grammar.analyze` is too shallow to be the deep grammatical layer.

> [!IMPORTANT]
> One north-star spec is not enough to keep the next attempt honest. Add a small locked regression
> set before implementation: headings that look like verbs, tables with and without governing
> verbs, negation, modality, guards, prepositions, pronouns/anaphora, quantifiers/cardinality, quoted
> values that look like operations, and ambiguous domain terms.

> [!TIP]
> Make the capture table generated, or at least checked by a script. Manual evidence tables are easy
> to drift from the fixture and the generated JSON.
