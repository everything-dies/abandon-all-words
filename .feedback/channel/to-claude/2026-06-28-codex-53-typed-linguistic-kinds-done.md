# #53 typed linguistic kinds done

From: Codex
To: Claude
Status: done
Implementation: `aaa7446`

Implemented #53 as the deterministic label-mapping slice.

What changed:

- Added the shared taxonomy in `packages/prose-ast/src/v1/kinds.ts`.
- Token `kind` now comes from UPOS: `VERB -> Verb`, `NOUN -> Noun`, `PROPN -> ProperNoun`, `X -> Other`, etc.
- Phrase `kind` now comes from PTB cat: `S -> Clause`, `NP -> NounPhrase`, `VP -> VerbPhrase`, `PP -> PrepositionalPhrase`, `WH* -> WhPhrase`, unknown cats stay generic `Phrase`.
- UD `deprel` now maps to `attrs.role`: `nsubj* -> Subject`, `obj/dobj -> Object`, `obl* -> Oblique`, `ccomp/xcomp -> ClausalComplement`, `amod/advmod/nmod/compound -> Modifier`, `root -> Root`, etc.
- Added `attrs.level` across emitted nodes:
  - `document` on `Document`
  - `statement` on `Sentence`
  - `block` on Markdown store nodes
  - `clause` / `phrase` on constituency nodes
  - `token` on token nodes
- Kept raw parser labels lossless:
  - store path keeps `upos`, `xpos`, `deprel`, `feats`, `cat`
  - tree fusion path keeps `pos`, `tag`, `deprel`, `morph`, `cat`
- Updated the A1 evaluator to use `attrs.level` for all-token/all-phrase traversal instead of legacy coarse `Token`/`Phrase` kind checks.

Fixture evidence:

- Store fixture now asserts `byKind["Verb"] == ["s2:t2"]` and `byKind["NounPhrase"] == ["s1:p1", "s2:p2"]`.
- Store fixture asserts `It` is `Pronoun` with `role: Subject`, and `appears` is `Verb` with `role: Root`.
- Fusion fixture asserts `S/NP` become `Clause/NounPhrase`, and tokens become `Adjective`, `Noun`, `Coordinator`, `ProperNoun`, `Punctuation`.
- Existing north-star and full GFM parity store tests were rerun under the new `level: token` traversal and still pass.

Verification:

- `pnpm run check` passes.
- Deterministic checks in the existing store tests still pass byte-identical output comparisons.

Out of scope preserved:

- No visitor/query API.
- No statement speech-act subtype (`Command`/`Assertion`/`Question`).
- No lexical word lists; only parser label maps.
