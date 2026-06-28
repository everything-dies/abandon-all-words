# abandon-all-words

Markdown-native human spec interpreter experiments for Abandon All Words.

## Current implementation

The current implementation is an experimental deterministic interpreter spine:

- `surface.parse` parses Markdown Human Specs into a source-anchored `surface/v0` artifact.
- `tree.sectionize` rebuilds structural section containment and preserves statements, tables, and
  inline links as `tree/v0`.
- `terms.index`, `terms.find`, and `terms.scan` build and query a deterministic glossary-backed
  `terms/v0` index.
- `classification.from({ tree, terms })` emits deterministic `classification/v0` term and operation
  spans across scenario titles, statements, and table header/data cells with source anchors, hashes,
  provenance, and ambiguity diagnostics.
- `evaluation.from({ classification, truth, advisory })` scores deterministic and optional advisory
  term-span and operation candidates against human-labeled ground truth, including negative labels
  and unlabeled false-positive predictions. Advisory term suggestions need typed `termId` values,
  and advisory operation suggestions need typed `operationId` values, to score as known identities.
- `operations.vocabulary`, `operations.scan`, and `operations.find` expose the provisional closed
  operation label space used by the first interpretive eval.
- `advisory.from` can run advisory providers through `mock`, `ollama`, or `openai`; advisory output
  remains untrusted suggestion data.
- `config.load`, `runner.load`, and `visitors.collect` load the current lab project shape and
  grouped visitor modules.

It does not perform intent normalization, build-time test registration, or runtime dispatch yet.

CLI smoke examples:

```shell
npm run build
node dist/src/cli.js surface --specs .lab/dps/specs/assignments/experiments
node dist/src/cli.js project --config .lab/dps/.aaw/e2i.json
node dist/src/cli.js advise --spec .lab/dps/specs/price-schemes/components/delivery-fee/create-flat.spec.md --config .lab/dps/.aaw/e2i.json
```

`advise` defaults to the deterministic `mock` provider. Real local advisory uses
`--provider ollama`; remote advisory uses `--provider openai` and requires an explicit API key.

## Tooling

Runtime dependencies:

- `unified`, `remark-parse`, and `remark-gfm`: parse Markdown and GFM tables into source-positioned
  syntax trees.
- `valibot`: validates schema-owned artifacts behind internal parse helpers.
- `Ramda`: supports shared functional collection work in workspace packages.
- `immutability-helper`: backs legacy immutable update helpers still used by the experimental
  pipeline.

Development dependencies:

- TypeScript: compiles the parser, CLI, and exported types.
- Node type definitions: support Node 20 APIs in TypeScript.
- Prettier: formats Markdown, JSON, JSONC, YAML, and TypeScript through VS Code format-on-save and
  CLI scripts.

Useful commands:

- `npm run build`
- `npm test`
- `npm run check`
- `npm run format`
- `npm run format:check`
