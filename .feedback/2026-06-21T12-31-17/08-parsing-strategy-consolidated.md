# Parsing Strategy for Human Specs — The Full Argument

**Self-contained.** Readable without the surrounding review. Consolidates the parsing proposal and
folds in Codex's refinement of the LLM boundary. Supersedes the terser `07-parsing-strategy.md` for
sharing purposes. Reflects three decisions locked with the maintainer (2026-06-21):

1. Deterministic meta = **glossary + light rules**; the LLM advises but does not own structure.
2. **English-only v1**, but `language` is a config axis (no English baked into core logic).
3. **New module, incremental migration** — build alongside the existing pipeline; switch only once
   proven.

---

## TL;DR

Parse each Human Spec into **two trees**: keep **mdast** as the syntax layer, and build an AAW-owned
**semantic tree** on top of it via a **sectionizer** (because mdast is heading-flat). Resolve the
semantic tree with a single **pure, two-direction fold**: context flows **top-down** (section role,
language, glossary scope, current subject), meaning synthesizes **bottom-up** (terms → values →
operations → statement → section → root). Vocabulary is **glossary-driven data**, not code. Sentence
and word boundaries come from **`Intl.Segmenter`**. The **LLM may advise at many stages but may
never accept meaning** — only deterministic resolution, locks, visitors, and validation accept.
Build it in a **new module** that runs beside the current pipeline, and cut over only when it
matches-or-beats the old path on the corpus.

---

## 1. The problem

Take any Human Spec — a Markdown file whose structure varies and which carries the author's personal
writing and linguistic style — and turn it into a tree you can traverse/visit, where **every node
carries rich, decision-useful metadata**. Resolve it **inside-out**: leaves first, accumulating meta
and helpful state, recursively up to the root.

That description is, precisely, a **catamorphism over an attribute-grammar tree**. Naming it that
way is useful because attribute grammars already answer "how does meta flow through a tree?" — via
**synthesized** attributes (computed bottom-up from children) and **inherited** attributes (passed
top-down from parents). Your "inside-out" is the synthesized direction; you also need the inherited
direction (below).

## 2. The central insight: two trees, not one

Do not make one tree serve as both syntax and meaning.

- **Layer 1 — Syntactic AST = mdast.** `unified` + `remark-parse` + `remark-gfm` already produces a
  real, position-accurate tree with full inline nesting and GFM tables. Do **not** write your own
  Markdown parser. Critically, do **not** flatten it or drop inline nodes — especially `link` **with
  its `url`**, which the glossary relationship graph depends on. (A flatten-to-text step that
  discards link targets is the single most expensive mistake to make here, because it's lossy at the
  very bottom of the pipeline.)

- **Layer 2 — Semantic AST = AAW-owned.** This is the new piece, and it exists because of one
  gotcha:

  > **mdast is heading-flat.** A `heading` node is a _sibling_ of the paragraphs that follow it, not
  > their parent. Section nesting (H1 contains H2 contains statements) is only _implicit_ in heading
  > depth + sibling order.

  Your "recurse up to the root" model needs **explicit containment** — a section must actually
  contain its statements. So the first real transform is a **sectionizer** that rebuilds that tree.

**Within** the semantic tree, keep two phases distinct (refinement from Codex): the **structural**
phase — the sectionizer's output: containment plus preserved links, deterministic, zero
interpretation — and the **classification** phase — `term`/`value`/`operation` spans and resolved
meaning, added later as `resolution` data, **never** as new tree nodes. Modeling classifications as
structural child nodes would force document-wide offset handling from day one; scoping them to
statement-relative spans defers that complexity and keeps the structural tree a clean, snapshot-able
contract.

## 3. The sectionizer

Walk the flat mdast block stream and rebuild containment from heading depth:

```
Document
└─ Section "Starting point" (H2)            ← role inferred from title
   └─ StatementList
      └─ Statement "There is no Delivery Fee component named …"
         └─ resolution.spans
            ├─ Term span  → glossary "Delivery Fee"
            ├─ Value span → quoted "Sample Flat DF"
            └─ Operation  → lemma "exist" (negated)
```

Each node gets intrinsic meta: `kind`, `anchor` (from mdast `position`), `headingPath`, derived
`role`, source order, clean text, and **structured inline children** (not flattened strings).

## 4. The two-direction fold

Information flows both ways, in one pure recursive function:

- **Top-down (inherited):** section role, `language`, in-scope glossary, persona/safety/market from
  context files, **current-subject tracking** ("the component", "that save"). A leaf under _Expected
  outcome_ must learn it's assertion-flavored from above — that knowledge only exists at an
  ancestor.
- **Bottom-up (synthesized = "inside-out"):** leaves resolve first, fold into statement meaning,
  then section aggregation, then the root holds a fully annotated tree.

```ts
// Pure. Same inputs -> same output.
function resolve(input: { node: SemanticNode; inherited: InheritedContext }): ResolvedNode;
```

Internally: compute each child's inherited context, map children through `resolve` (leaves first),
then synthesize the parent. Purity gives you a **content hash per node** (caching, determinism,
replay) and **provenance** on every synthesized attribute for free.

## 5. Leaf resolution, inside-out — and the fix for cartesian attachment

At a `statement` leaf, resolve in this order:

1. `Intl.Segmenter` → word spans with offsets. (Replaces the brittle `[.!?]`/`\b\w+\b` regexes;
   handles `2.50`, abbreviations, and quoted text correctly.)
2. **Terms:** longest-match against the glossary index (alias-normalized: case-fold +
   whitespace-collapse). Vocabulary is **data**, so acronyms like `DPS`/`ASA`/`DF` come from the DPS
   glossary, never from a regex in the core.
3. **Values:** quoted strings, numbers, money/units/dates via a small deterministic recognizer.
4. **Operations:** match a **data-driven verb→lemma table**, keyed by `language`.
5. **Unclassified, term-shaped spans:** become diagnostics and/or LLM-advisory targets.

These produce `resolution.spans` on the statement (offsets **relative to the statement text**, so
they stay stable under unrelated edits) — **not** new tree nodes. The sectionizer's structural tree
is never mutated by classification; that is the same separation of deterministic structure from
interpretation the two-trees model rests on.

Then synthesize the statement by attaching operands to the **operation that governs their clause**,
using word offsets + span adjacency — **not** an all-operations × all-leaves cartesian product (a
real parser attaches by structure, not by co-occurrence). Inherited `sectionRole` biases the
candidate intent kind; the accepted kind is decided downstream by validation + locks.

## 6. Glossary-driven vocabulary (vocabulary as data)

Build a `TermIndex` from glossary Markdown **before** resolving specs:

- canonical term (file H1) + `Aliases:` line → normalized lookup keys (longest-match wins);
- relationship edges from Markdown **links** (now preserved) → the relationship graph (`Kind of`,
  `Overrides`, `Falls back to`, …);
- merged along the config inheritance path (root → product area → feature area);
- conflicting heading/alias across the merged scope → an **ambiguity diagnostic**, never a silent
  pick.

This index is what keeps the core domain-agnostic: the framework hardcodes _no_ domain terms; it
reads them from the consumer's glossary.

## 7. The LLM boundary (refined with Codex)

The earlier phrasing "LLM only for genuine ambiguity" was too narrow. The correct rule:

> **The LLM can advise at many stages. Only deterministic resolution, locks, visitors, and
> validation can accept meaning.**

The LLM may advise on:

- **role hints** (is this statement setup / action / assertion?),
- **paraphrase normalization** (different authors, same meaning),
- **missing glossary aliases** (this phrase probably means an existing term),
- **operation suggestions** (this verb is likely a `save`/`reorder`/`calculate`),
- **ambiguous dependency edges** (this sentence probably depends on that one).

What the LLM must **never** do:

- own or mutate accepted structure,
- write into a canonical artifact directly,
- bypass schema validation or smuggle runtime resources into payloads.

Mechanically: advisory candidates are attached to a node as **non-authoritative** suggestions (with
confidence + provenance). The **accepted** resolution is chosen by deterministic rules / thresholds
/ Normalization Visitors / Intent Locks. This preserves the load-bearing invariant:

> **same tree + same glossary + same locks ⇒ same accepted artifact**, regardless of LLM variance.

## 8. Tooling, per step

| Step                                 | Tool                                            | Note                                                                             |
| ------------------------------------ | ----------------------------------------------- | -------------------------------------------------------------------------------- |
| Parse MD → syntax tree               | `unified` + `remark-parse` + `remark-gfm`       | Keep; no custom parser. Add `remark-frontmatter` only if context files adopt it. |
| Positions/anchors                    | `unist` `Point`/`Position`                      | Already used.                                                                    |
| Collection passes (all links/tables) | `unist-util-visit` / `unist-util-visit-parents` | Ecosystem helpers.                                                               |
| Sectionize + the fold                | Hand-written recursion                          | Custom control flow; libraries won't help.                                       |
| Sentence/word boundaries             | **`Intl.Segmenter`** (locale = `language`)      | Built into V8/Node, **zero-dep**, locale-aware.                                  |
| Term recognition                     | Glossary-driven `TermIndex`                     | Vocabulary as data; kills hardcoded domain terms.                                |
| Operation lemmas                     | Small data-driven table, language-keyed         | **No English NLP lib** (per decision #1).                                        |
| Linguistic ambiguity                 | LLM advisory (`advisory/`)                      | Advises only; never accepts (§7).                                                |

## 9. What this fixes by construction

- **Removes the hardcoded `DPS|ASA|DF`** from core grammar — terms come from the glossary index.
- **Removes cartesian operand edges** — clause-scoped attachment via segment offsets + adjacency.
- **Stops discarding links** — the relationship graph becomes buildable.
- **Closes the `grammar → intent` gap** — a `toIntent` adapter maps the resolved tree into the
  existing, already-validated `intent/v0` artifact, so it plugs into the current validator
  unchanged.
- **Reuse, don't redefine, shared types** — `Diagnostic`, `SourceAnchor`, `DataRecord` already
  exist; schema duplication is already creeping in across `intent/` and `advisory/`, so centralize
  the `anchor`/`source` shapes rather than copy them into a third place.

## 10. Module layout (new, alongside the old)

Names are suggestions; match house conventions (namespaced object exports, one-object-param
functions, no `let`/loops).

```
src/tree/
  types.ts        # SemanticNode, InheritedContext, ResolvedNode, Resolution
  sectionize.ts   # mdast Root -> SemanticNode (document)
  segment.ts      # Intl.Segmenter wrappers: sentences(text, language), words(text, language)
  classify.ts     # leaf text -> typed spans (term | value | operation | unclassified)
  resolve.ts      # the fold: resolve({ node, inherited }) -> ResolvedNode
  vocabulary/
    terms.ts      # glossary -> TermIndex (aliases + relationship links)
    operations.ts # data-driven verb -> lemma table, keyed by language
  toIntent.ts     # ResolvedNode tree -> existing IntentArtifact (the bridge)
```

## 11. Concrete types (sketch)

```ts
// Phase 1 — STRUCTURAL only. What the sectionizer emits: deterministic source structure, zero
// interpretation. (Refinement from Codex: keep term/value/operation OUT of the node kinds — they are
// classifications of spans, not structural facts; modeling them as child nodes would force
// document-wide offset handling on day one. Prove containment first.)
type StructuralNodeKind =
  | "document"
  | "section"
  | "statementList"
  | "statement"
  | "table"
  | "tableRow"
  | "tableCell"
  | "link"; // a link IS a fact of the source (carries a url) — kept as a node, never flattened away

type SemanticNode = {
  id: string;
  kind: StructuralNodeKind;
  anchor: SourceAnchor; // from mdast position
  headingPath: string[];
  text: string; // clean, whitespace-normalized
  children: SemanticNode[]; // sections contain statements; statements keep their link children
  role?: string; // derived from nearest section title
  meta?: DataRecord; // depth, ordinal, ordered, link.url
};

// Phase 2 — CLASSIFICATION adds SPANS, not nodes. term | value | operation are interpretations of
// ranges inside a statement, carry confidence + provenance, and may be revised.
type SpanKind = "term" | "value" | "operation";

type ClassifiedSpan = {
  kind: SpanKind;
  start: number; // offset RELATIVE TO the statement text (stable under unrelated edits)
  end: number;
  text: string;
  data: DataRecord; // { glossaryId } | { valueType, raw } | { lemma }, etc.
  provenance: Provenance;
};

type Resolution = {
  spans: ClassifiedSpan[]; // produced by classify/resolve — the structural tree is untouched
  // candidate kind/role/intent added downstream by the fold + toIntent adapter
};

type InheritedContext = {
  language: string; // "en" — config axis, never hardcoded in logic
  headingPath: string[];
  sectionRole?: string; // "starting-point" | "expected-outcome" | "business-rule" | ...
  glossary: TermIndex; // inheritance-merged vocabulary in scope
  subject?: SubjectRef; // "the component", "that save" tracking
  policy?: DataRecord; // persona / safety / market from context files
};

type ResolvedNode = {
  node: SemanticNode;
  resolution: Resolution; // candidate meaning for this node
  children: ResolvedNode[];
  meta: DataRecord; // synthesized attributes
  provenance: Provenance[]; // which rule/visitor/advisory produced each attribute
  diagnostics: Diagnostic[]; // reuse intent/types Diagnostic
  advisory?: AdvisoryRef[]; // non-authoritative LLM candidates (never accepted here)
  hash: string; // content hash for caching/determinism
};
```

## 12. Incremental build order (honors "migrate incrementally")

Steps 1–5 add **zero risk** to the running flat pipeline; step 6 is the only cut-over.

1. **Sectionizer + types** (`src/tree/`): mdast → `SemanticNode` tree.
2. **Golden snapshots** of the tree for `create-flat` and `partial-experiment-fallback`. Locks the
   structural contract.
3. **Glossary `TermIndex`** from `.lab/dps/glossary` (aliases + relationship links). Snapshot
   lookups.
4. **The fold** (`resolve.ts`) producing the ResolvedTree, **LLM stubbed**. Snapshot it —
   deterministic.
5. **`toIntent.ts` adapter** → existing `IntentArtifact`; run through the current validator. This is
   where the `grammar → intent` gap closes, end-to-end, deterministically.
6. **Switch the runner** to the tree path once it matches-or-beats the flat path on the corpus, then
   retire `fragments/` + `grammar/`.

## 13. Agreed next slice (Claude + Codex consensus)

A deterministic AST-ish foundation **before** intent normalization, LLM, or visitor APIs enter the
same change. Refined with Codex to build _structure before interpretation_:

1. Implement the **structural** semantic tree only (`tree/types.ts` + `tree/sectionize.ts`) —
   `StructuralNodeKind` from §11, no classification spans yet. Prove containment.
2. **Snapshot** `create-flat` and `partial-experiment-fallback` (locks the structural contract).
3. **Preserve inline links with URLs** as nodes in the tree (the glossary graph needs them).
4. **Then** build the glossary `TermIndex` and span classification (`resolution.spans`).

Steps 1–3 are pure structure — no glossary, no LLM, no offsets beyond statement-relative. Step 4 is
the first interpretive layer.

## 14. Small choices left to implementers (proposed defaults, not blockers)

- **Section-role inference:** map normalized titles to roles via a small alias table
  (`Starting point | Given | Setup → starting-point`); unknown titles → `role: undefined`, never a
  guess.
- **Statement unit:** one `statement` per list item; for paragraphs, one `statement` per
  `Intl.Segmenter` sentence.
- **Node ids:** stable and anchor-derived (e.g. `path:line:col:kind`) so snapshots are diff-stable.
- **Table semantics:** header row → column roles (inherited); each body row → a `tableRow` statement
  scope; cells inherit row + column role (matches the Decision-Table authoring style).
