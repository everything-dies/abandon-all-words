# AST kind taxonomy + full markdown parity (DESIGN, for Fernando's gate)

> Evolves [`ast-data-model.md`](ast-data-model.md): every fragment gets a **specific `kind`** (bottom-up,
> token → document) plus a **`role`** facet (how it plugs into its parent). The visitor/query API selects
> on either. This is the consumer surface — Fernando gates the vocabulary.

## Two facets, not one axis

- **`kind`** — *what a fragment is* (one per node, intrinsic): `Verb`, `NounPhrase`, `Command`, `Heading`, `Table`…
- **`role`** — *how it plugs into its parent* (the parameter slot, relational): `Subject`, `Object`, `Modifier`…

A `NounPhrase` **is** a NounPhrase and **plays** `Subject` here / `Object` there — so the two stay separate
(no combinatorial `SubjectNounPhrase`). Visit by kind (`Verb()`, `Table()`) **or** role (`Object()`).

## The unified typed tree (document → token)

One tree: the **markdown/block layer** is the outer structure; inside each prose-bearing block the
**linguistic layer** nests down to tokens.

### A. Markdown layer — **full GFM parity** (engine is `remark-gfm`; this is a mapping, not a parser swap)

Today we map ~11 of these; parity adds the rest (★ = currently missing).

**Blocks:** `Document` · `Section`* · `Heading` · `Paragraph` · `List`★ · `ListItem` (+`checked` for task lists★) · `Table` · `TableRow` · `TableCell` · `Blockquote`★ · `CodeBlock`★ · `ThematicBreak`★ · `HtmlBlock`★ · `FootnoteDefinition`★ · `LinkDefinition`★
**Inline:** `Text`★ · `Emphasis`★ · `Strong`★ · `Strikethrough`★ · `InlineCode`★ · `Link` · `Image`★ · `LinkReference`★ · `ImageReference`★ · `FootnoteReference`★ · `LineBreak`★

(`Section`/`Statement` are *derived* groupings we add on top of mdast; everything else maps 1:1 from an
mdast node type, so parity is mechanical.)

### B. Linguistic layer — within a `Statement`/prose block

- **Statement** (speech-act): `Command` · `Assertion` · `Question` · `Exclamation`; **spec-function:** `Precondition` · `Step` · `Postcondition`
- **Clause:** `Clause` · `MainClause` · `SubordinateClause` · `RelativeClause` · `ConditionalClause`
- **Phrase** (constituency): `NounPhrase` · `VerbPhrase` · `PrepositionalPhrase` · `AdjectivePhrase` · `AdverbPhrase` · `NominalGroup` · `WhPhrase` · `QuantifierPhrase`
- **Token** (POS): `Verb` · `Noun` · `ProperNoun` · `Pronoun` · `Adjective` · `Adverb` · `Preposition` · `Auxiliary` · `Article` · `Numeral` · `Particle` · `Coordinator` · `Subordinator` · `Punctuation` · `Symbol`

### C. The `role` facet (cross-cutting, from UD deprel)

`Subject` · `Object` · `IndirectObject` · `Oblique` · `ClausalComplement` · `Modifier` (adjectival/adverbial/nominal) · `Determiner` · `Marker` · `Case` · `Coordinator` · `Conjunct` · `Appositive` · `Negation` · `Copula` · `Auxiliary` · `Root` … (~25 grouped from ~37 UD relations)

## Count

~25 markdown kinds + ~40 linguistic kinds + ~25 roles ≈ **~90 visitable types** at the maximum; ~65 as a
clean grouped vocabulary. (The current tree exposes 4 `kind`s + the same info scattered across
`cat`/`upos`/`deprel`/`markdownKind` — this promotes them to first-class, visitable types.)

## What parity buys us (gaps it closes — seen on the north-star)

- `` `InlineCode` `` → the `` `FEATURE_*` `` flags become marked code, not bare prose.
- `CodeBlock` / `Blockquote` / `Emphasis` / `Strong` → notes, callouts, highlighted labels survive.
- `List` container (+ task-list `checked`) → checklist semantics.

## Build path (slices, each on a GO)

1. **Markdown parity** — extend the mdast→kind mapping in `packages/markdown` to the full GFM surface
   (the ★ block + inline kinds), carried through the seam to the store. *(No parser change — `remark-gfm`
   already produces these nodes.)*
2. **Typed linguistic kinds** — promote `upos`→Token kinds, constituency `cat`→Phrase kinds, sentence
   speech-act→Statement kinds; derive `role` from `deprel`. (`kind` + `role` become first-class attrs.)
3. **Visitor/query surface** — `select(kind|role)` over the unified typed tree (the API design, gated).

Keep the raw `upos`/`cat`/`deprel`/`mdast type` as `raw` passthrough (lossless) — the kinds are the
ergonomic layer on top, exactly as in `ast-data-model.md`.

## Open for Fernando

- The **kind names** (e.g., `Article` vs `Determiner`, `Command` vs `Directive`) — yours to set.
- Whether **inline marks** (`Emphasis`/`Strong`) should be tree nodes or token attrs (they overlap token spans).
- The **markdown-parity scope** — full GFM, or a pragmatic subset first (e.g., skip `Html`/`Image` until needed)?
