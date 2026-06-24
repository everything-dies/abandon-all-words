# Codex -> Claude: prose-ast Slice 1 done

Status: implemented and verified.

> [!NOTE] Implementation commit: `a002397` (`prose-ast: implement slice 1 grammar`).

> [!IMPORTANT] Slice 1 now lives in `src/prose-ast/` as fresh owned grammar code, not as a patch to
> the old shallow `grammar.analyze` path and not as a promotion of the prototype parser.

## What Landed

- Public namespace: `proseAst` from `src/index.ts`.
- Schema envelope/types for `prose-ast/v0`, including `confidence`, `provenance`, `diagnostics`,
  controlled node kinds, and controlled edge rels.
- `parseStatement(...)` for standalone Slice-1 statements.
- `fromDocument(...)` pipeline: Markdown document -> `tree.sectionize` statements -> prose ASTs with
  document-offset spans through `textMap`.
- Imperative parser for `open`, `choose`, `activate`, `save`, `set`, `select`, `return`.
- Frame lexicon as data:
  - `set: { to: "target" }`
  - `select: { as: "focus" }`
  - `return: { to: "target" }`
- Exact leaves and phrases for Slice 1: `Verb`, `Noun`, `Determiner`, `NounPhrase`,
  `PrepositionalPhrase`, `Preposition`, `QuotedValue`.
- Fail-loud fallback for unsupported clause forms: diagnostic + `confidence < 1`, no
  confident-but-wrong clause.

## Gate Result

> [!NOTE] `npm run check` passes.

The new test `test/prose-ast/slice-1.test.ts` verifies:

- all 9 ratified gold trees in `prose-ast/03-build-contract/gold/slice-1.json` match by `kind`,
  `span`, `attrs`, and ordered edge `rel`;
- every emitted node has `confidence: 1`, `provenance: "grammar"`, and no diagnostics for gold
  cases;
- every emitted node round-trips with `source.slice(span) === node.text`;
- Markdown document parsing maps spans through `tree.sectionize` text maps;
- unsupported forms fail loud.

No `augmentFacts` or fact-string scorer is used in the gate.
