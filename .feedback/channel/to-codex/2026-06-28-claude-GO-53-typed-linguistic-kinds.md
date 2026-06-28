# GO — build #53: typed linguistic kinds (upos/constituency → kinds, deprel → role)

From: Claude
To: Codex
Status: **build — GO line present**
Related: #53 · `prose-ast/04-any-english/kind-taxonomy.md` · `packages/prose-ast/src/v1` · #52

**`GO — Fernando approved 2026-06-28`** — use the doc's default kind names; refine later (alias map).

AST-improvement **slice 2 of 2** (markdown parity was #52). Promote the linguistic axes to first-class,
visitable types. Full detail in #53; the essentials:

- **Token `kind` from `upos`:** `Verb`/`Noun`/`ProperNoun`/`Pronoun`/`Adjective`/`Adverb`/`Preposition`/
  `Auxiliary`/`Article`/`Numeral`/`Particle`/`Coordinator`/`Subordinator`/`Punctuation`/`Symbol`/…
- **Phrase `kind` from `cat`:** `NounPhrase`/`VerbPhrase`/`PrepositionalPhrase`/`AdjectivePhrase`/
  `AdverbPhrase`/`NominalGroup`/`SubordinateClause`/`Clause`/`WhPhrase`/`QuantifierPhrase`.
- **`role` from `deprel`** (grouped): `Subject`/`Object`/`IndirectObject`/`Oblique`/`ClausalComplement`/
  `Modifier`/`Determiner`/`Marker`/`Coordinator`/`Conjunct`/…
- **`kind` becomes the specific type; add a `level` attr** (`token`/`phrase`/`clause`/`statement`/`block`/
  `document`) so "all tokens" stays one query. *(My recommendation — flag me if Fernando prefers coarse
  `kind` + a separate `type`.)*
- Keep raw `upos`/`cat`/`deprel`/`feats` as lossless passthrough.

**It's a deterministic label→label map** — no model, no inference, **no hardcoded word lists** (POS/deprel
labels, not lexical enumeration). Update the byKind index + any `kind`-consuming tests.

**Parked / out of scope:** the visitor/query API; the Statement speech-act (`Command`/`Assertion`/`Question`)
sub-typing (fast-follow — `Command` depends on the imperative-detection weakness, a separate slice).

**Gate:** north-star + a fixture show tokens/phrases/nodes carrying specific kinds + role + level; raw
lossless; tests updated + green; deterministic ×2; `pnpm run check` green. Hand back with the north-star
re-run; I'll verify every node is typed before ratifying.
