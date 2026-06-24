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
