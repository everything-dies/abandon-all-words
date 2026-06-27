# prose-ast schema v1 — any English

> **Status (2026-06-26): settled + implemented.** The envelope + hybrid vocabulary below were gated by
> Fernando (2026-06-24) and are built — A1 categorization, A2 grammaticality, and the A1.5 coref + NER
> enrichment all emit this shape. For the **normalized, queryable store** form of the same data (the
> byId node store backing the query/traverse API), see [`ast-data-model.md`](ast-data-model.md).

> The re-derived schema for the **any-English** target. The **envelope carries over** from v0; what
> changes is the **vocabulary** (universal, not register-specific) and the **grammaticality verdict**.
> Consumer-facing surface — Fernando gates the shape.

## Envelope (unchanged from v0)

`kind` · `text` (rendered) · `span` (source enclosure) · `sourceRanges?` (markdown-crossing) · `attrs`
· `edges: {rel, node}[]` · `diagnostics: {severity, code, message, span?}[]` · `confidence` (0–1;
`<1 ⇒ ≥1 diagnostic`) · `provenance` (`grammar` | `lemmatizer` | `llm`; now also `deep-grammar`).

## Vocabulary — UD backbone + constituency nesting + an AAW enrichment layer

**Gated (Fernando 2026-06-24):** (1) **hybrid** tree — constituency phrase nesting *and* dependency
relations; (2) keep **Universal Dependencies** as the standard backbone *and* **enhance it with an
AAW-specific taxonomy** serving the library's intents.

- **Structural kinds:** `Document` → `Sentence` (one per statement from the Markdown layer).
- **Phrase nodes (constituency):** `kind: "Phrase"`, `attrs.cat` (`S`/`NP`/`VP`/`PP`/… from the
  constituency parser) — phrases nest phrases and tokens to any depth: the "HTML/XML element" nesting.
- **Token leaves:** `kind: "Token"`, `attrs`: `pos` (UPOS, e.g. `VERB`/`NOUN`), `lemma`,
  `morph` (UD features `{Tense, Number, Person, Mood, …}`), optional `tag` (PTB). **Punctuation is a
  first-class token** (`pos: "PUNCT"`, `deprel: "punct"`, attached to its phrase/clause head) — carried
  with a span, never dropped.
- **Dependency relations, overlaid on the same tokens:** each token carries its `head` + UD **`deprel`**
  (`nsubj`/`obj`/`obl`/`amod`/`det`/`case`/`mark`/`conj`/…), as an attr and a typed edge — so the tree
  holds *both* views: phrase nesting (constituency) **and** typed word-to-word relations (dependency =
  the charter's "metadata on how nodes connect").
- **AAW enrichment layer:** additional library-specific attrs/edges layered on the UD/constituency
  base — carried with `provenance: "aaw"`, **never replacing** the raw UD. Standard underneath; our
  value-add on top. Includes:
  - illocution / mood→mode — **incl. sentence type from terminal punctuation** (`?` → interrogative,
    `!` → exclamative/emphatic, `.` → declarative): the base UD `PUNCT` token gets a _functional_ reading
    on its `Sentence` — directly feeding intent (a question vs a command → a different Playwright move);
  - value / field / entity / intent tags — **incl. quoted spans** (quotation marks → literal-string
    candidates, e.g. a `"Submit"` button label or text to type — high-value for the spec→Playwright
    bridge);
  - **coreference** (`refersTo` → antecedent node id) — **implemented** (LingMess, gold-blind vs
    OntoGUM, CoNLL-F1 ≈ 0.60);
  - **named entities** (`attrs.entity.type` from NER) — **implemented** (passthrough of Stanza NER);
  - the rest of the intent/binding-relevant taxonomy is its own design thread (semantic roles, discourse).

Tools: **Stanza** (UD-native POS/lemma/morph/dependency — the default) + **benepar** (constituency), operating on the
same tokens so the two views align. This is the deepest representation — the charter's "as detailed
and as deep as possible," now for *any* English.

## Grammaticality verdict (the "compliant vs not")

On `Sentence` (and optionally clause spans): `attrs.grammaticality ∈ {compliant, noncompliant,
unknown}`, plus `diagnostics` saying **where and why** (which constraint, at which span). Produced by
the **deep grammar** (HPSG ERG parses cleanly ⇒ compliant; needs robust-repair ⇒ not — or a CCG
type-check), `provenance: "deep-grammar"`. A non-compliant sentence **still carries the robust
dependency categorization** (fail-soft) — "understandable, but not compliant," exactly the soul.

## Multi-producer composition

Each node's `provenance` names its source: `grammar` (Stanza dependency+POS + benepar constituency), `lemmatizer`,
`deep-grammar` (ERG/CCG verdict), `llm` (constrained residual). **Disagreement ⇒ fail-loud**: the
owned engine lowers `confidence` and emits a diagnostic rather than silently picking. Layers compose
over the *same* token spans (stand-off), so the AST is one tree with attributed, sourced nodes.

## Gate status

**Settled (Fernando 2026-06-24):**
- **Hybrid tree** — constituency phrase nesting *and* dependency relations.
- **UD backbone + an AAW enrichment taxonomy** (keep the standard, layer our value-add).
- `deep-grammar` added to the `provenance` set.

**Remaining (my lean; proceeding unless redirected):**
- Grammaticality verdict at **sentence level** for v1 (per-clause later).
- The **AAW enrichment taxonomy content** is its own design thread — I'll sketch the initial set (the
  intent/binding-relevant categories: illocution, value/field/entity, anaphora) for your input, and
  layer it incrementally; it's additive (`provenance:"aaw"`), so it doesn't block the UD/constituency
  base.
