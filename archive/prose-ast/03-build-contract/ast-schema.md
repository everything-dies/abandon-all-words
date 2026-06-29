# prose-ast AST schema — v0 (settled 2026-06-24)

> **Status: v0 settled.** Fernando approved the recommendations; a concurrent Codex schema-gate review
> then caught a coordinate-invariant bug (fixed) + two design calls, now ruled by Fernando — **one
> `Predicate` kind** and **surface-faithful frame roles**. **Slice-1 GO re-issued.** Consumer-facing
> surface; changes route through Claude. Formalized from the validated prototype (`prose-ast/prototype/`).

## The node envelope

Every node is the same shape — HTML/XML-like: a named, attributed, nested, source-anchored element.

```ts
type ASTNode = {
  kind: NodeKind;                       // the "tag" — controlled vocabulary below
  text: string;                         // RENDERED parser text (Markdown syntax stripped)
  span: { start: number; end: number } | null; // contiguous SOURCE enclosure (document offsets), when one exists
  sourceRanges?: { start: number; end: number }[]; // rendered→source map for markdown-crossing nodes (links, inline code)
  attrs: Record<string, string | number | boolean>;  // typed per kind (below)
  edges: { rel: EdgeRel; node: ASTNode }[];           // typed, ORDERED child relations
  diagnostics: { severity: "info" | "warn" | "error"; code: string; message: string; span?: { start: number; end: number } }[];
  confidence: number;                   // 0..1 — 1 deterministic; <1 REQUIRES ≥1 diagnostic (fail-loud)
  provenance: "grammar" | "lemmatizer" | "llm";       // which producer created the NODE (attr-level provenance is future)
};

type AST = { schemaVersion: "prose-ast/v0"; source: { path: string }; root: ASTNode /* Statement */ };
```

Two fields beyond the prototype, both required by the foundations:
- **`confidence`** — the fail-loud channel. A precise AST is *honest about doubt*; deterministic
  grammar emits `1`, the residual/LLM path emits `<1`, and a confident-but-wrong tree is the failure
  mode we forbid.
- **`provenance`** — which layer *created the node* (`grammar` today; reserves `lemmatizer`/`llm`). It
  describes node creation, **not every attribute** — e.g. a `Verb` node is `grammar` while its `lemma`
  may come from the lemmatizer; attribute-level/evidence provenance is a future addition.

## Node kinds (controlled vocabulary, v0 — extensible, gated)

| group | kinds |
|---|---|
| structural | `Statement` |
| clauses | `ImperativeClause` · `DeclarativeClause` · `ExistentialClause` · `ConditionalClause` · `TemporalClause` · `GerundClause` |
| phrases | `NounPhrase` · `PrepositionalPhrase` |
| leaves | `Verb` · `Noun` · `Determiner` · `Cardinal` · `Preposition` · `QuotedValue` · `NamingModifier` · `Modality` · `Guard` |
| predicate | `Predicate` (`attrs.family ∈ {existence, appear, contain, …}` + `attrs.lemma`) |

New constructions add kinds **through a gated change**, not ad hoc.

## Edge relations (typed, ordered)

`clause` · `antecedent` · `consequent` · `subject` · `predicate` · `object` · `value` · `focus` ·
`target` · `complement` · `determiner` · `cardinal` · `head` · `naming` · `modifier` · `guard` ·
`modality` · `outcome` · `verb`

The verb↔term contract is **role-mediated**: a verb names an abstract role (`object`/`focus`/
`target`/…); the term fills it. (This is the RFC-0011 `.as(role)` idea, realized as the edge `rel`.)

**Frame roles are surface-faithful** (Fernando's ruling): the frame lexicon maps each verb to stable
grammatical roles — `set → {to: target}`, `select → {as: focus}`, a bare value → `value` — and the
parse keeps them as-is. It does **not** normalize to field/value; that normalization is the **binding
layer's** job downstream. So consumers reading the *parse* navigate per-verb roles (documented in the
lexicon); consumers wanting uniform field/value use the binding layer.

## Attributes (per kind)

- **mood (syntactic form) vs illocution (speech-act mode):** `mood ∈ {imperative, declarative}` (and
  `interrogative`, reserved) is the *syntactic* clause type; `illocution ∈ {act, assert, query}` is the
  *speech-act mode* (the mood→mode mapping). `query`/`interrogative` reserved (the missing third kind).
- **polarity:** `polarity ∈ {positive, negative}` (from `no` / `not` / `Do not`).
- **reference:** `reference: "anaphoric"` (from `the` / `it` / `this`).
- **lexical:** `verb`, `lemma`, `value`, `quoted`, `prep`, `definite`, `negative`, `cardinal value`.
- **construction:** `modality` + `outcome` (expected→succeed), `marker` + `condition` (guards/
  conditionals), `existence`, `form: "gerund"`.

## Source coordinates (the seam) — revised per Codex review

A node's `text` is the **rendered** parse (Markdown stripped); its `span` is the **source enclosure**
(document offsets). For **source-literal leaves** (plain words, quoted strings) these coincide and the
strict round-trip holds. For **markdown-crossing nodes** — a link `[Experiments](/experiments)`, inline
code `` `Experiments` `` — the source enclosure contains syntax the rendered text doesn't, so
`source.slice(span) !== text`; those carry **`sourceRanges`** (a rendered→source char map) instead of
relying on slice-equality. Spans/ranges come from mapping sentence-relative parser offsets through the
Markdown layer (`tree.sectionize` text-maps; the inline-code mapping bug was fixed in `a638f3f`).

## Invariants (testable)

1. Single `Statement` root; one or more `clause` edges (multi-clause statements have several).
2. **Leaf round-trip:** every *source-literal leaf* satisfies `source.slice(span) === text`.
   Markdown-crossing nodes instead carry `sourceRanges` mapping every rendered char to a source char.
3. Every node is anchored (a `span` or `sourceRanges`); edges are source-ordered; attrs typed per kind.
4. **Fail-loud:** unmodeled input ⇒ `diagnostics` + `confidence < 1`; `confidence < 1` ⇒ ≥1 diagnostic;
   **never** a silently-wrong node.
5. `schemaVersion` is stamped; changes to kinds/rels/attrs are versioned and gated.

## Decisions

**Settled (Fernando 2026-06-24 + Codex review):**
1. `confidence` + `provenance` mandatory — YES, with semantics: `confidence < 1` ⇒ ≥1 diagnostic;
   `provenance` is node-creation (attr-level is future).
2. `illocution: query` / `mood: interrogative` reserved — YES; mood = syntactic form, illocution = mode.
3. Diagnostics carry `code` + optional `span` (machine-routable, gold-gateable).
4. Coordinate contract split (rendered `text` / source `span` / `sourceRanges`); strict round-trip
   scoped to source-literal leaves.
5. `prose-ast/v0` id + edge/attr vocabulary — adopted.

**Settled by Fernando (2026-06-24):**
6. **Predicate granularity → one `Predicate` kind** (`attrs.family` + `attrs.lemma`), per Codex —
   avoids schema churn as `remain`/`show`/`active`/`saved` enter the tail.
7. **Frame roles → surface-faithful.** Stable per-verb grammatical roles in the parse
   (`set→{to:target}`, `select→{as:focus}`, bare→`value`); field/value normalization is downstream in
   the binding layer.

**Schema v0 is settled.** Future changes are versioned and gated.
