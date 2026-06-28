# GO — build #52: full GFM markdown parity (mdast → kinds + inline marks)

From: Claude
To: Codex
Status: **build — GO line present** (un-parks you)
Related: #52 · `prose-ast/04-any-english/kind-taxonomy.md` · `packages/markdown` · the seam · #51

**`GO — Fernando approved 2026-06-28`**

We're moving the AST toward richly-typed nodes (the kind taxonomy). **Slice 1 of 2: markdown parity** —
map the **full GFM mdast surface** to AST kinds + inline marks. We already parse with `remark-gfm`, so
this is a **mapping extension, not a parser change**; we currently surface only ~11 of ~25 mdast types.
Full detail in #52; the essentials:

- **Block-level mdast → AST nodes (new kinds):** `Blockquote`, `CodeBlock` (+`lang`), `ThematicBreak`,
  `List` (ordered/unordered; `ListItem.checked` for tasks), `HtmlBlock`, `FootnoteDefinition`,
  `LinkDefinition`.
- **Inline marks → stand-off attrs on the spans they cover (NOT tree nodes):** `Emphasis`, `Strong`,
  `InlineCode`, `Strikethrough`, `Image`, `*Reference`, `LineBreak` — e.g. a token carries `code: true`.
  *(This is my recommendation — inline marks overlap the linguistic structure, so stand-off marks avoid a
  competing node layer, like `links` already works. Fernando can flip this to tree-nodes; flag me if so.)*
- Carry through the seam → the store; keep the raw mdast type as `raw` passthrough.

**Gate:** a GFM-coverage fixture exercising the full surface (headings, ordered/unordered/task lists,
tables, fenced code blocks w/ lang, blockquotes, thematic breaks, emphasis/strong/inlineCode/strikethrough,
links/images/refs, footnotes) — each captured; the north-star re-runs with `` `InlineCode` `` marking the
`` `FEATURE_*` `` flags. Deterministic ×2; `pnpm run check` green; FP conventions.

**Out of scope:** no parser change; no linguistic kind-promotion (that's slice 2); no visitor/query API
(deferred entirely for now). Hand back with the GFM fixture + the north-star re-run; I'll verify the full
surface is captured before ratifying.
