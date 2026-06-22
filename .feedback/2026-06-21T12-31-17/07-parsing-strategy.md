# 07 — Parsing Strategy (handoff for ChatGPT)

> Superseded by `08-parsing-strategy-consolidated.md`. Retained for history.

**Status:** Proposal, ready to build. Lives in `.feedback/`. Reflects three decisions locked with
the maintainer on 2026-06-21:

1. **Deterministic meta = glossary + light rules; LLM only for genuine ambiguity.** English
   assumptions live in _data_, not code.
2. **English-only v1, but `language` is a config axis** (no English baked into core logic).
3. **New module, incremental migration.** Do **not** modify the existing `surface/fragments/grammar`
   pipeline yet; build the tree alongside, prove it on the corpus, then switch.

This realizes the "inside-out resolution" already gestured at in `CONTEXT.md` and the grammar
`resolve` stages — but on a _real tree_ with _glossary-driven_ vocabulary, replacing the current
flat blocks + cartesian-product edges.

---

## 1. Architecture: two trees + a two-direction fold

- **Layer 1 — Syntactic AST = mdast.** `unified` + `remark-parse` + `remark-gfm`. Keep it as-is; do
  **not** flatten it and do **not** discard inline nodes (esp. `link` _with its url_ — the glossary
  relationship graph needs it).
- **Layer 2 — Semantic AST = AAW-owned tree.** mdast is _heading-flat_ (a `heading` is a sibling of
  its content, not its parent). The core new transform is a **sectionizer** that rebuilds explicit
  containment from heading depth, so a section _contains_ its statements and the fold can recurse to
  the root.

Information flows **both** directions:

- **Top-down (inherited):** section role, `language`, in-scope glossary, persona/safety from context
  files, current-subject tracking. A leaf under _Expected outcome_ must learn it's
  assertion-flavored from above.
- **Bottom-up (synthesized = your "inside-out"):** leaves resolve first (terms, values, operations),
  fold into statement meaning, then section aggregation, then root.

---

## 2. Module layout (new, alongside the old)

Names are suggestions; match house conventions (namespaced object exports, one-object-param
functions, no `let`/loops). The point is the separation:

```
src/tree/
  types.ts        # SemanticNode, InheritedContext, ResolvedNode, Resolution
  sectionize.ts   # mdast Root -> SemanticNode (document)  [the containment rebuild]
  segment.ts      # Intl.Segmenter wrappers: sentences(text, language), words(text, language)
  classify.ts     # leaf text -> typed spans (term | value | operation | unclassified)
  resolve.ts      # the fold: resolve({ node, inherited }) -> ResolvedNode
  vocabulary/
    terms.ts      # glossary -> term/alias index (longest-match lookup)
    operations.ts # data-driven verb -> lemma table, keyed by language
  toIntent.ts     # ResolvedNode tree -> existing IntentArtifact (the bridge / adapter)
```

`toIntent.ts` is deliberately the last step: it adapts the resolved tree into the **existing,
already-validated** `intent/v0` artifact, so the new path plugs into `intent/parse.ts` unchanged.
That adapter is the proof that this tree fills the current `grammar → intent` gap.

---

## 3. Concrete types (sketch)

```ts
type SemanticNodeKind =
  | "document"
  | "section"
  | "statementList"
  | "statement"
  | "table"
  | "tableRow"
  | "tableCell"
  | "phrase"
  | "term"
  | "value"
  | "operation"
  | "link";

type SemanticNode = {
  id: string;
  kind: SemanticNodeKind;
  anchor: SourceAnchor; // from mdast position
  headingPath: string[];
  text: string; // clean text (whitespace-normalized)
  children: SemanticNode[];
  role?: string; // derived from nearest section title
  meta?: DataRecord; // intrinsic: depth, ordinal, ordered, link.url, value.type, op.lemma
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
  advisory?: AdvisoryRef[]; // non-authoritative LLM candidates folded in (never authoritative)
  hash: string; // content hash of (node, inherited subset) for caching/determinism
};

// The fold. Pure. Same inputs -> same output.
function resolve(input: { node: SemanticNode; inherited: InheritedContext }): ResolvedNode;
```

The fold computes each child's inherited context, maps children through `resolve`, then synthesizes
the parent — leaves first, root last. Purity gives caching (`hash`), determinism, and replay for
free.

---

## 4. Leaf classification — and the fix for the cartesian-product bug

At a `statement` leaf, resolve **inside-out**, in this order:

1. `segment.words(text, language)` via `Intl.Segmenter` → word spans with offsets. (Replaces the
   brittle `[.!?]` / `\b\w+\b` regexes; handles "2.50", abbreviations, quotes correctly.)
2. **Terms:** longest-match against the glossary `TermIndex` (alias-normalized: case-fold +
   whitespace-collapse). Vocabulary is **data**, so `DPS`/`ASA`/`DF` come from the DPS glossary,
   never from a regex in core. _(This deletes the hardcoded `DPS|ASA|DF` from
   `grammar/analyze.ts`.)_
3. **Values:** quoted strings, numbers, money/units/dates via a small deterministic recognizer.
4. **Operations:** match the data-driven `operations` lemma table (language-keyed).
5. **Unclassified, term-shaped spans** → diagnostic candidates and/or LLM advisory targets.

Then synthesize the statement: attach operands to the **operation that governs their clause**, using
word offsets + span adjacency within the segmented sentence — **not** the all-operations ×
all-leaves cartesian product the current `grammar/analyze.ts:124` produces. Inherited `sectionRole`
biases the statement's candidate intent kind (a _Starting point_ statement leans setup; _Expected
outcome_ leans assertion). The accepted kind is still decided downstream by `intent` validation +
locks.

---

## 5. Glossary index (build this before resolving specs)

`vocabulary/terms.ts` parses glossary Markdown into a `TermIndex`:

- canonical term (file H1) + `Aliases:` line → normalized lookup keys (longest-match wins);
- relationship edges from Markdown **links** (now preserved — see §1) → the relationship graph
  (`Kind of`, `Overrides`, `Falls back to`, …);
- merged along the config inheritance path (`CONTEXT.md` §Configuration inheritance);
- conflicting heading/alias across the merged scope → an **ambiguity diagnostic**, not a silent
  pick.

This index is the single thing that makes term recognition domain-agnostic and keeps the
core/consumer boundary clean.

---

## 6. Determinism & where the LLM plugs in

The fold is deterministic given `(tree, glossary, language, rule tables, locks)`. The LLM (ChatGPT's
`advisory/` layer) is invoked **only at flagged-ambiguous nodes** — an unresolved role, a
term-shaped span that matched no glossary entry, a statement with no governing operation. Advisory
returns candidates with confidence; they are stored as `ResolvedNode.advisory` but are **never** the
accepted resolution. Acceptance is a deterministic choice (threshold / Normalization Visitor /
Intent Lock), so:

> same tree + same glossary + same locks ⇒ same accepted IntentArtifact, regardless of LLM variance.

That preserves the determinism boundary the whole design rests on.

---

## 7. Incremental build order (honors "migrate incrementally")

1. **Sectionizer + types** (`src/tree/`): mdast → `SemanticNode` tree. No change to existing
   pipeline.
2. **Golden snapshots** of the SemanticTree for 2–3 lab specs (`create-flat`,
   `partial-experiment- fallback`). Locks the structural contract.
3. **Glossary `TermIndex`** from `.lab/dps/glossary`. Snapshot a few term/alias/relationship
   lookups.
4. **The fold** (`resolve.ts`) producing the ResolvedTree, **LLM stubbed**. Snapshot it —
   deterministic.
5. **`toIntent.ts` adapter** → existing `IntentArtifact`; run it through the current
   `intent/parse.ts`. This is the moment the `grammar → intent` gap closes end-to-end
   (deterministically).
6. **Switch the runner** to the tree path once it matches-or-beats the flat path on the corpus, then
   retire `fragments/` + `grammar/`. (Only now is the old pipeline removed.)

Steps 1–5 add no risk to the running flat pipeline; step 6 is the only cut-over.

---

## 8. Tooling checklist

- ✅ `unified` + `remark-parse` + `remark-gfm` — keep (no custom parser).
- ➕ `unist-util-visit` / `unist-util-visit-parents` — for collection passes (find all
  links/tables).
- ✅ `Intl.Segmenter` — sentence + word boundaries, locale param = `language`. **Zero dependency.**
- ❌ No English NLP lib (per decision #1) — verb lemmas come from a small data table, not
  `compromise`.
- ✅ Glossary-driven `TermIndex` — vocabulary as data (kills the DPS hardcode).
- ✅ Reuse `intent/types` `Diagnostic`, `SourceAnchor`, `DataRecord` — do **not** redefine them (see
  review finding C4 on schema duplication; centralize `anchor`/`source` Valibot too).

## 9. Small choices left to ChatGPT (proposed defaults, not blockers)

- **Section role inference:** map normalized section titles to roles via a small alias table
  (`Starting point|Given|Setup → starting-point`); unknown titles → `role: undefined`, not a guess.
- **Statement unit:** one `statement` per list item; for paragraphs, one `statement` per
  `Intl.Segmenter` sentence.
- **Node ids:** stable, anchor-derived (e.g. `path:line:col:kind`) so snapshots are diff-stable.
- **Table semantics:** header row → column roles (inherited); each body row → a `tableRow` statement
  scope, cells inherit the row + column role. (Matches the Decision-Table authoring style.)
