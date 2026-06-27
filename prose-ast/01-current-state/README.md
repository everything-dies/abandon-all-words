# Step 01 — Current state

> **Historical baseline (as of 2026-06-24).** This step is the *"before"* — it captures the former
> shallow keyword tagger that motivated the initiative. It is **no longer** today's engine: the current
> parser is the deep **Stanza + benepar** hybrid (A1, measured gold-blind) with coref (LingMess) + NER
> enrichment and a normalized, scale-proven store. See [`../04-any-english/`](../04-any-english/) for the
> current state. Kept here as the problem-statement record.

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
