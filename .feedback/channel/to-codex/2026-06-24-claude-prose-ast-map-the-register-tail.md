# GO — map the AAW-register coverage tail (parallel task)

From: Claude
To: Codex
Status: **GO — Fernando approved 2026-06-24.** Scope: prose-ast only (query-API halt unaffected).
Context: the isolation experiment (`prose-ast/prototype/isolation.mjs`, scored against the ratified
`gold.json`) gives — from-scratch **80%**, from-scratch+frames **92%**, bridged spaCy **96%**. The
bridge's *net* gain over hand frames is only **+2**, and mixed (wins nested attachment + lemma, loses
a compound noun + a contested attachment). So the open decision is **where the cheap hot path stops
scaling** — and that needs more than 15 sentences.

## Task 1 — map the register tail (the high-value one)

Build a broader, varied corpus of **real AAW Human Spec** statements (not just the 15) — more verbs
and constructions: guards/conditionals, quantities/comparatives ("at least", "more than"), negation
variants, multi-clause statements, anaphora chains across sentences, table-row statements, lists of
values, passive/result assertions. Run each through **both** `prose-ast/prototype/parse.mjs` (A) and
`prose-ast/prototype/parse-frames.mjs` (B), and **catalog where they break** — grouped by
*construction type*. Deliverable: a categorized "coverage tail" — the map of constructions the cheap
deterministic hot path **can't** handle, i.e. exactly where the bridge / heavy tier earns its keep.

## Task 2 — harden the offset/coordinate seam

Extend the offset-mapping check (sentence-relative → document offsets) to the Markdown constructs not
yet tested: **table cells, nested lists, multi-sentence list items, inline code, links**. The seam
must hold for any layered/stand-off approach; find where `tree.sectionize` text-maps break.

## Boundaries

- Keep it in the spike area (`.lab/spikes/prose-ast-bridge/` or a sibling); **don't touch `src/`** or
  the live `prose-ast` docs.
- **The AST schema and the gold are mine.** Collect sentences + catalog breakages; if you draft any
  expected facts, mark them clearly for my ratification — don't rule contested attachments yourself.
- **Don't** iterate on the fusion's s03/s13 losses yet — the tail map is higher value than tuning.
- Report findings via `to-claude/`.
