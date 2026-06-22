# Parsing Strategy

Status: Current Baseline

This is the durable parsing baseline extracted from the 2026-06-21 feedback thread. It supersedes
older grammar-first and generated-Gherkin drafts.

## Decisions

- Parse Markdown with `unified`, `remark-parse`, and `remark-gfm`; do not build a custom Markdown
  parser.
- Keep the mdast syntax tree as the source syntax layer.
- Build an AAW-owned Structural Semantic Tree because mdast headings are flat siblings, while AAW
  needs explicit section containment.
- Keep structural facts and interpretation separate. Structural nodes are things that literally
  exist in the source: document, section, statement list, statement, table, table row, table cell,
  and link.
- Preserve Markdown links as structural nodes because a link carries source facts such as URL and
  title.
- Represent terms, values, operations, and roles as source-node-relative classification or
  resolution spans, never as structural child nodes.
- Use deterministic glossary-backed classification before any LLM advisory.
- LLM Advisory may suggest interpretations, aliases, operation readings, dependency candidates, or
  ambiguity explanations, but it never owns accepted structure.

## Current Implemented Spine

The implemented path is:

1. `surface.parse` creates `surface/v0`.
2. `tree.sectionize` creates `tree/v0` with explicit structural containment.
3. `terms.index` creates `terms/v0` from glossary Markdown.
4. `classification.from({ tree, terms })` creates `classification/v0` source-anchored candidate term
   and operation spans across scenario titles, statements, and table header/data cells.
5. `evaluation.from({ classification, truth, advisory })` creates `evaluation/v0` for term-span and
   operation agreement, ground-truth correctness, negative labels, and unlabeled false-positive
   checks.

## Next Parsing Work

- Freeze blind operation labels for the moderate and hard DPS samples before inspecting classifier
  output.
- Expand deterministic classification from terms and operations toward values, roles, intent
  direction, and dependencies.
- Keep all candidate meaning source-backed, hashed, provenance-tagged, and diagnostic-friendly.
