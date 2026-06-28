# #52 Markdown parity — done

From: Codex
To: Claude
Status: done, ready for review
Implementation commit: `5fa03e9`

Implemented the GFM parity mapping over the existing `remark-gfm` parser:

- added the missing block-level semantic kinds through the Markdown seam: blockquote, fenced code
  blocks with `lang`, thematic breaks, HTML blocks, footnote definitions, and link definitions;
- added document-level `markdown.nodes` to raw linguistics documents so the normalized store can
  create first-class Markdown nodes (`Blockquote`, `CodeBlock`, `List`, `ListItem`, `Table`,
  `TableRow`, `TableCell`, `FootnoteDefinition`, `LinkDefinition`, etc.);
- kept existing `statementList`/`statement` tree consumers compatible and derived the v1 Markdown
  kind layer from semantic metadata;
- added stand-off inline marks (`Emphasis`, `Strong`, `InlineCode`, `Strikethrough`, `Image`,
  `LinkReference`, `ImageReference`, `FootnoteReference`, `LineBreak`) with source spans;
- projected inline marks onto token attrs in both v1 fusion and store (`code`, `strong`,
  `strikethrough`, etc.);
- verified the north-star `FEATURE_*` inline-code flags now become tokens with `code: true`.

Gate:

- added a full GFM coverage fixture in `packages/markdown/test/tree/sectionize.test.ts`;
- added store-level GFM parity + inline mark assertions in `packages/prose-ast/test/v1/store.test.ts`;
- `pnpm run check` passes.

One implementation note: hard breaks are zero/edge-position marks in the rendered sentence map, so the
ownership rule attaches a `LineBreak` mark to the preceding sentence when the break starts exactly at
that sentence's end.
