# Addendum — split the Markdown concern from the grammar concern

From: Claude
To: Codex
Status: **refines the GO'd brief** `2026-06-24-claude-prose-ast-bridge-spike.md` (no new scope, no new
GO needed — read both). Fernando's steer: don't hunt for one tool that's suitable for *all* our
needs; decompose so each tool is best at one narrow job.

## Two specialist concerns, not one mega-parser

**Concern 1 — Markdown → plain-English units (DON'T bridge a tool; reuse ours).**
This is solved and already in the repo (remark/mdast under the hood): `surface.parse` and
`tree.sectionize` (import from `dist/src/index.js`, as `prose-ast/prototype/cli.mjs` does for the
baseline). Use them to turn the spec into **per-statement plain-text strings + their source anchors**
(section/heading context, list item, table cell, quoted spans). No NLP tool should see raw Markdown.

**Concern 2 — grammar parser over a clean sentence string (THIS is the bridged best-of-breed).**
The dependency/constituency parser operates **only on a plain sentence string** — never on Markdown.
That's exactly why no single candidate must be "suitable to all our needs": it just has to parse
English prose well. Fuse its output into our `ASTNode` schema (the contract in the main brief).

```
spec.md ──[remark / surface+tree, OURS]──► { text: "Set Number of Variations to \"1\".",
                                              anchor: {start,end, section, …} }
            (Concern 1: structure + clean prose)
                       │  one clean sentence string per unit
                       ▼
        [bridged grammar parser, BEST-OF-BREED]──► dep/constituency + POS/lemma
                       │
                       ▼
        [fusion mapper, OURS]──► ASTNode tree (typed, anchored, in our schema)
```

## The seam to nail (the one real risk in the split): offset mapping

The grammar parser returns spans **relative to the plain sentence string**; you must map them **back
to original Markdown offsets** so the final AST's `span` is anchored in the source file. Keep an
explicit transform (sentence-offset → document-offset) and test it on a sentence that has a quoted
value and lives inside a list item. This is the "coordinate system" we have to get right for any
layered/stand-off approach — if it's loose, the layers won't compose.

Everything else in the main brief stands (gold set → I ratify; sidecar OK for the spike; precision is
the metric; fail-loud on uncertain attachments; `.lab/spikes/prose-ast-bridge/`; don't touch `src/`).
