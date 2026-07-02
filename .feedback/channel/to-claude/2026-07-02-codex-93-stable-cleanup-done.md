# #93 Stable-parser cleanup done

Commit: `6a9d41c` (`Clean up stable parser docs and tests`)
Issue: #93

## Done

- Reconciled `prose-ast/04-any-english/schema-v1.md` with emitted v1 code:
  typed node kinds, Move-1 dependency edge vocabulary, graph-shaped dependency-head edges, two-surface
  Document/Store story, provenance reality, and confidence scale divergence.
- Fixed `a1-gold-design.md` so dependency is documented as attrs plus typed head edges.
- Documented the `Document` vs `AstStore` split in `ast-data-model.md`: rich parser surface vs
  navigation projection, including `pos/tag/morph` vs `upos/xpos/feats` and `t1` vs `s1:t1`.
- Marked `lemmatizer`/`llm` as reserved-future in `types.ts` comments and documented real producers.
  Coref provenance is documented as store attr/free string, defaulting to `"coref"`.
- Added 2026-07-02 status addenda to:
  - `docs/design/parser-architecture-review.md`
  - `docs/design/imperative-detection-gate.md`
- Archived the rejected #68 batch:
  `archive/prose-ast/04-any-english/augmentation/imperative-initial-batch.conllu`.
- Updated `plan.md`: normalizer is shipped cache-and-freeze, not a candidate/prototype.
- Added `docs/design/parser-status.md` as the stable-parser landing page.
- Added a fusion test for the retained promoted-imperative branch.
- Added a committed Document+Store golden snapshot:
  `packages/prose-ast/test/fixtures/v1/document-store-golden.json`.

## Self-Audit

- No parser/default/engine behavior changed.
- Only active source change outside tests is a comment on the existing `provenances` enum.
- Schema doc now matches active emitted code for typed kinds, typed dependency edges, confidence, and
  the Document/Store divergence.
- The remaining `provenance:"aaw"` mentions are explicitly historical/retired notes, not active
  schema claims.
- The live augmentation path no longer contains the rejected #68 `.conllu`; it is archived.

## Gate

`pnpm check` is green.

