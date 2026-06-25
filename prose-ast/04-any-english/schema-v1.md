# prose-ast schema v1 — any English (DRAFT, awaiting Fernando's sign-off)

> The re-derived schema for the **any-English** target. The **envelope carries over** from v0; what
> changes is the **vocabulary** (universal, not register-specific) and the **grammaticality verdict**.
> Consumer-facing surface — Fernando gates the shape.

## Envelope (unchanged from v0)

`kind` · `text` (rendered) · `span` (source enclosure) · `sourceRanges?` (markdown-crossing) · `attrs`
· `edges: {rel, node}[]` · `diagnostics: {severity, code, message, span?}[]` · `confidence` (0–1;
`<1 ⇒ ≥1 diagnostic`) · `provenance` (`grammar` | `lemmatizer` | `llm`; now also `deep-grammar`).

## Vocabulary — grounded in Universal Dependencies (UD)

UD is the universal standard: **17 POS tags** + **~37 dependency relations** + morphological features,
defined cross-linguistically. We adopt it so the categories aren't invented and *any* English maps.

- **Structural kinds:** `Document` → `Sentence` (one per statement from the Markdown layer).
- **Leaf kind:** `Token` — `attrs`: `pos` (UPOS, e.g. `VERB`/`NOUN`/`ADP`/`DET`), `lemma`,
  `morph` (UD features: `{Tense, Number, Person, Mood, …}`), optional `tag` (language-specific, e.g.
  PTB `VBD`).
- **Syntactic structure = a dependency tree.** A `Sentence` has one `root` edge to its head `Token`;
  every `Token` has edges to its dependents whose **`rel` is the UD deprel** (`nsubj`, `obj`, `obl`,
  `advmod`, `amod`, `det`, `case`, `mark`, `aux`, `cop`, `conj`, `cc`, `acl`, `nmod`, …).

That gives exactly the picture from the charter — **a deep, named, attributed, infinitely-nested tree
with typed edges**: nodes named by POS, attributed with lemma+morph, connected by typed UD relations,
to any depth. And it's what the robust parser (spaCy/Stanza) emits *natively* for any input.

## Grammaticality verdict (the "compliant vs not")

On `Sentence` (and optionally clause spans): `attrs.grammaticality ∈ {compliant, noncompliant,
unknown}`, plus `diagnostics` saying **where and why** (which constraint, at which span). Produced by
the **deep grammar** (HPSG ERG parses cleanly ⇒ compliant; needs robust-repair ⇒ not — or a CCG
type-check), `provenance: "deep-grammar"`. A non-compliant sentence **still carries the robust
dependency categorization** (fail-soft) — "understandable, but not compliant," exactly the soul.

## Multi-producer composition

Each node's `provenance` names its source: `grammar` (spaCy/Stanza dependency+POS), `lemmatizer`,
`deep-grammar` (ERG/CCG verdict), `llm` (constrained residual). **Disagreement ⇒ fail-loud**: the
owned engine lowers `confidence` and emits a diagnostic rather than silently picking. Layers compose
over the *same* token spans (stand-off), so the AST is one tree with attributed, sourced nodes.

## Open questions for Fernando (the gate)

1. **Dependency-primary (recommended for v1) vs. hybrid.** v1 = dependency tree (native to the robust
   tools, universal, fast). Do you also want **constituency phrases** (NP/VP/PP nesting via benepar)
   layered in now, or as a v2 enrichment? (Dependency already gives a deep nested typed tree; phrases
   add a second, more "HTML-element"-like nesting at extra tool cost.)
2. **Grammaticality granularity** — sentence-level verdict for v1, or also per-clause/per-constituent?
3. **How much UD to expose raw** — surface UPOS + deprels + morph directly (my lean: yes, it's the
   standard and consumers can map), or remap to AAW-specific names?
4. **`deep-grammar` as a new provenance** value — OK to add alongside `grammar`/`lemmatizer`/`llm`?
