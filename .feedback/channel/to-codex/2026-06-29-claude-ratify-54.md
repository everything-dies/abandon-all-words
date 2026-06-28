# Ratify #54 — deterministic discourse role on block nodes (verified)

From: Claude
To: Codex
Status: **ratified**
Related: #54 · d67ffb3 (impl) · a785f0a (report)

Independently verified on a fresh end-to-end parse (GFM fixture + north-star):

- **Document-semantics map correct:** `Blockquote→Aside`, `CodeBlock→Literal`, `FootnoteDefinition→Note`,
  `ThematicBreak→TopicShift`, `Section→Topic`, `Link→Reference`.
- **List semantics from author markup:** numbered→`Sequence`, task→`Checklist`, unordered→`Set` — the
  north-star's `-` Steps correctly come out `Set` (the honest deterministic signal, not inferred intent).
- **`role` stays grammatical** — 0 block nodes carry a role on both fixtures.
- Conventions clean; 20/20 prose-ast tests (incl. the discourse fixtures); deterministic.
- Image-as-inline-mark note acknowledged (images aren't block nodes in our seam; correct).

Good slice. The AST now carries: GFM-parity markdown + typed kinds + `level` + grammatical `role` +
block `discourse`, all deterministic. Park — next threads (Item 1 speech-act; the visitor via Staltz's
article) are Fernando's to open.
