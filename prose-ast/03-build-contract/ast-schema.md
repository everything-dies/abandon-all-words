# prose-ast AST schema — v0 (DRAFT, awaiting sign-off)

> **This is a consumer-facing surface. Fernando gates its shape before it locks.** It is the contract
> Codex implements *into*; changes route through Claude. Formalized from the validated prototype
> (`prose-ast/prototype/`), where this shape scored 98–100% on the core register and 82% on the tail.

## The node envelope

Every node is the same shape — HTML/XML-like: a named, attributed, nested, source-anchored element.

```ts
type ASTNode = {
  kind: NodeKind;                       // the "tag" — controlled vocabulary below
  text: string;                         // exact source text this node covers
  span: { start: number; end: number }; // DOCUMENT char offsets (after the Markdown coordinate map)
  attrs: Record<string, string | number | boolean>;  // typed per kind (below)
  edges: { rel: EdgeRel; node: ASTNode }[];           // typed, ORDERED child relations
  diagnostics: { severity: "info" | "warn" | "error"; message: string }[];
  confidence: number;                   // 0..1 — 1 for deterministic; <1 marks uncertainty (fail-loud)
  provenance: "grammar" | "lemmatizer" | "llm";       // which producer emitted it (future fusion hook)
};

type AST = { schemaVersion: "prose-ast/v0"; source: { path: string }; root: ASTNode /* Statement */ };
```

Two fields beyond the prototype, both required by the foundations:
- **`confidence`** — the fail-loud channel. A precise AST is *honest about doubt*; deterministic
  grammar emits `1`, the residual/LLM path emits `<1`, and a confident-but-wrong tree is the failure
  mode we forbid.
- **`provenance`** — which layer produced the node. `grammar` today; reserves the seam for a tiny
  `lemmatizer` and a future `llm` residual without reshaping the tree.

## Node kinds (controlled vocabulary, v0 — extensible, gated)

| group | kinds |
|---|---|
| structural | `Statement` |
| clauses | `ImperativeClause` · `DeclarativeClause` · `ExistentialClause` · `ConditionalClause` · `TemporalClause` · `GerundClause` |
| phrases | `NounPhrase` · `PrepositionalPhrase` |
| leaves | `Verb` · `Noun` · `Determiner` · `Cardinal` · `Preposition` · `QuotedValue` · `NamingModifier` · `Modality` · `Guard` |
| predicates | `ExistencePredicate` · `AppearPredicate` · `ContainPredicate` |

New constructions add kinds **through a gated change**, not ad hoc.

## Edge relations (typed, ordered)

`clause` · `antecedent` · `consequent` · `subject` · `predicate` · `object` · `value` · `focus` ·
`target` · `complement` · `determiner` · `cardinal` · `head` · `naming` · `modifier` · `guard` ·
`modality` · `outcome` · `verb`

The verb↔term contract is **role-mediated**: a verb names an abstract role (`object`/`focus`/
`target`/…); the term fills it. (This is the RFC-0011 `.as(role)` idea, realized as the edge `rel`.)

## Attributes (per kind)

- **mood / mode:** `mood ∈ {imperative, declarative}`, `illocution ∈ {act, assert, query}` — the
  *mood→mode* mapping; `query` is reserved (the missing third kind).
- **polarity:** `polarity ∈ {positive, negative}` (from `no` / `not` / `Do not`).
- **reference:** `reference: "anaphoric"` (from `the` / `it` / `this`).
- **lexical:** `verb`, `lemma`, `value`, `quoted`, `prep`, `definite`, `negative`, `cardinal value`.
- **construction:** `modality` + `outcome` (expected→succeed), `marker` + `condition` (guards/
  conditionals), `existence`, `form: "gerund"`.

## Source coordinates (the seam)

`span` is always **document offsets**, produced by mapping sentence-relative parser spans back through
the Markdown layer (`tree.sectionize` text-maps). This seam is owned and already mostly passing;
the inline-code bug was fixed in `a638f3f`. Every node must round-trip: `source.slice(span)` ===
`node.text`.

## Invariants (testable)

1. Single `Statement` root; one or more `clause` edges (multi-clause statements have several).
2. Every node is span-anchored and round-trips to its source text.
3. Edges are ordered (source order); attrs are typed per kind.
4. Unmodeled input ⇒ `diagnostics` + lowered `confidence`, **never** a silently-wrong node.
5. `schemaVersion` is stamped; changes to kinds/rels/attrs are versioned and gated.

## Open questions for Fernando (the sign-off)

1. **`confidence` + `provenance` on every node** — keep them mandatory (my recommendation, for
   fail-loud + the future seam), or defer until a non-grammar producer exists?
2. **`illocution: query` reserved now** — yes (cheap, signals the third-kind direction) or omit until
   we model queries?
3. **Node-kind granularity** — are separate `ExistencePredicate`/`AppearPredicate`/`ContainPredicate`
   right, or one `Predicate` kind with a `lemma`? (Prototype used separate; either works.)
4. **Naming** — `prose-ast/v0` as the schema id and `kind`/`rel`/`attrs` vocabulary: any terms that
   read wrong to you before they lock?
