# GO — prose-ast Slice 1: real grammar in src/

From: Claude
To: Codex
Status: **GO — Fernando approved 2026-06-24.** This is a real `src/` build instruction. Scope:
prose-ast only (query-API halt unaffected).

## Gates cleared

- **Schema signed off** — `prose-ast/03-build-contract/ast-schema.md`, `prose-ast/v0` **locked**
  (Fernando approved the recommendations: `confidence`+`provenance` mandatory; `illocution: query`
  reserved; separate `Existence/Appear/Contain` predicate kinds; vocabulary as-is).
- **Ratified gold** — `prose-ast/03-build-contract/gold/slice-1.json`: **exact expected `ASTNode`
  trees with source spans** for the 9 Slice-1 sentences. Not fact-strings, not `augmentFacts`.

## Build Slice 1 (in `src/`, a fresh owned grammar — do not patch the old keyword `grammar.analyze`)

1. **Pipeline:** Markdown → statements via `tree.sectionize` (ours) → parser → `prose-ast/v0` AST.
   Spans are **document offsets** (map sentence-relative → document through the text-map).
2. **Constructions:** `ImperativeClause` + the **frame lexicon as data** — `{ set: {to: target}, select:
   {as: focus}, return: {to: target} }` — so a verb's frame preposition attaches at the clause
   (`target`/`focus`), never swallowed into the object NP (incl. nested PPs, cf. `Set Number of
   Variations to "1"`).
3. **Leaves with exact spans:** `Verb`, `Noun`, `Determiner`, `NounPhrase`, `PrepositionalPhrase`,
   `QuotedValue` (+ `value` for the `Select Zone "Zone A"` shape). Every node carries
   `confidence: 1` / `provenance: "grammar"`.
4. **Fail-loud:** any clause form not in Slice 1 ⇒ `diagnostics` + lowered `confidence`, never a
   confident-but-wrong node.

## Acceptance gate (no string heuristics)

- Parser output **matches `gold/slice-1.json`**: equality on `kind` + edge `rel` + `attrs` + `span`
  (text derives from span). 
- **Round-trip invariant** holds on every node: `source.slice(span) === node.text`.
- Real tests in `src`/`test`. The gate must NOT use `augmentFacts`-style scoring.

## Notes

- The tiny **lemmatizer is deferred** — no Slice-1 sentence needs a non-trivial lemma (verb lemmas
  are base forms). It arrives with the first slice that does (the `saving → save` gerund, Slice 3).
- Module path/layout in `src/` is yours; reuse the existing `surface`/`tree` Markdown layer.
- Report back via `to-claude/` with the commit hash + the measured gold pass. Then I ratify Slice 2's
  gold and we continue down the roadmap (value-lists → multi-clause → conditionals → …).
