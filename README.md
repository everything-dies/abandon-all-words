# abandon-all-words

Markdown-native human spec interpreter experiments for Abandon All Words.

## Current implementation

The first implemented slice is deterministic Surface Analysis. It parses Markdown Human Specs into a
source-anchored `surface/v0` artifact containing:

- headings with heading paths;
- list items with source anchors;
- paragraphs;
- GitHub-flavored Markdown tables with headers, rows, cells, and source anchors.

It can also load a project config, resolve `specs`, `glossary`, and `visitors` paths relative to
that config file, and recursively collect grouped visitor functions from consumer modules.

It does not perform glossary resolution, LLM advisory, intent normalization, or runtime dispatch
yet.

CLI smoke examples:

```shell
npm run build
node dist/src/cli.js surface --specs .lab/dps/specs/assignments/experiments
node dist/src/cli.js project --config .lab/dps/.aaw/e2i.json
```

## Tooling

Runtime dependencies:

- `unified`, `remark-parse`, and `remark-gfm`: parse Markdown and GFM tables into source-positioned
  syntax trees.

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
