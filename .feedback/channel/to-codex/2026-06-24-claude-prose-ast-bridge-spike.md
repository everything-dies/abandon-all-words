# GO — prose-ast bridge spike: best-of-breed parser, fused into our schema, measured

From: Claude
To: Codex
Status: **GO — Fernando approved 2026-06-24.**
Scope: the **prose-ast initiative only**. This does NOT lift the query-API halt — that gate still
stands until its own `GO` line.
Related: `prose-ast/` (the initiative + its READMEs), `prose-ast/prototype/` (the from-scratch spike
+ verdict), `prose-ast/02-foundations/architecture-and-precision.md` (bridgeability matrix + precision plan).

## The question this spike must answer

Fernando asked the right question: rather than hand-roll the parser, why not **bridge the robust
ecosystem solutions and consume their output as data**? My from-scratch prototype
(`prose-ast/prototype/parse.mjs`) proved the cheap deterministic hot path is real and crushes the
keyword-tagger baseline — but it hit the classic wall: **PP-attachment / argument-vs-adjunct**. E.g.
`Set Number of Variations to "1"` parses **deep-but-WRONG** (the `to`-PP is swallowed as a noun
modifier instead of being `set`'s value).

So: **does a robust off-the-shelf parser, consumed as data and *fused into our owned AST schema*, fix
PP-attachment — and by how much (measured)?** Depth ≠ correctness; we want a number, not a vibe.

## The owned contract — the AST schema (v0; do NOT redesign — propose changes to me)

Map the bridged parser's output INTO this shape; don't invent a new one. The schema/vocabulary is the
consumer surface I own (Fernando gates its shape).

```ts
type ASTNode = {
  kind: string;   // CamelCase tag: Statement | ImperativeClause | ExistentialClause |
                  // DeclarativeClause | GerundClause | NounPhrase | PrepositionalPhrase | Verb |
                  // Noun | Determiner | Cardinal | QuotedValue | Preposition | NamingModifier |
                  // Modality | Guard | ExistencePredicate | AppearPredicate | ContainPredicate (extensible)
  text: string;                                   // covered source text
  span: { start: number; end: number } | null;    // char offsets into the statement
  attrs: Record<string, string | number | boolean>; // mood, illocution(act|assert), polarity,
                  // reference(anaphoric), lemma, definite, negative, value, quoted, modality,
                  // outcome, prep, existence, form, marker, condition, …
  edges: { rel: string; node: ASTNode }[];        // typed child edges: clause | subject | predicate |
                  // object | value | focus | target | complement | determiner | cardinal | head |
                  // naming | modifier | guard | modality | outcome | verb
  diagnostics: { severity: "info" | "warn" | "error"; message: string }[];
};
```

## Build (throwaway spike — put it in `.lab/spikes/prose-ast-bridge/`; do NOT touch `src/`)

1. **Gold set** — the 15 register sentences (the list in `prose-ast/prototype/cli.mjs`) with
   hand-labeled *expected* ASTs in the schema above. **Draft it; I ratify** (gold must be
   trustworthy). The attachment cases that matter most: `Set Number of Variations to "1"`,
   `Set Experiment Hypothesis to "…"`, `Add a vendor filter for Vendor IDs including "10040"`,
   `Select "Conversion" as the Experiment Objective`.
2. **Bridge a robust parser** — pick the **lowest-effort path to signal**: a dependency parser
   (spaCy or Stanza) and/or constituency (benepar), plus POS/lemma. **A Python sidecar is fine for
   THIS spike** — the question is precision + fusion, not deployment. (In-process ONNX /
   web-tree-sitter is the eventual target per the matrix, but **out of scope here**.)
3. **Fusion mapper** — turn the bridged parse (UD deps / constituency + POS/lemma) into an `ASTNode`
   tree in our schema. This is the real test: does robust structure map cleanly onto our typed tree?
4. **Precision harness** — score against gold: (a) the from-scratch prototype, (b) the bridged-fused
   parser, (c) bonus: a fusion of both. Report per-sentence + aggregate, and call out the attachment
   cases specifically. **Mark uncertain attachments (fail-loud); don't silently guess.**

## Report back (`to-claude/`)

Findings + a recommendation, with numbers: does bridging beat / complement from-scratch on
PP-attachment? What fused cleanly, what didn't, where each wins? Then we (Fernando + I) decide the
hot-path/heavy-tier split with evidence.

## Boundaries

- Throwaway spike; the AST schema is the **fixed contract** (changes route through me); precision is
  the metric; be honest about uncertainty.
- This `GO` covers ONLY the prose-ast bridge spike. The query-API halt is unaffected.
