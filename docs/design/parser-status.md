# Parser Status

Status as of 2026-07-02: **stable after cleanup**. The parser engine is not under active
restructure. Remaining work is interpretation/query ergonomics and any future enrichment, not the
core Stanza+benepar parser.

## Stable Default

- **Dependency/token backend:** Stanza `combined`, UD-native.
- **Constituency backend:** benepar on the shared tokenization.
- **Fusion surface:** `prose-ast/v1` `Document`.
- **Store surface:** `AstStore` navigation projection.
- **Normalizer:** shipped cache-and-freeze front end for terse spec-register imperatives.
- **Leading-POS override:** retained as a default-off flag only.

## Current Measured Baseline

From `prose-ast/04-any-english/results/a1-evaluation.json`:

| Attribute | Strict Accuracy |
| --------- | --------------: |
| UPOS      |          96.61% |
| tag       |          96.05% |
| lemma     |          97.18% |
| morph     |          91.16% |
| deprel    |          91.29% |
| head      |          88.77% |

Scheme-normalized morphology is 98.08%, deprel is 91.50%, and head remains 88.77%. The current
honest confident-wrong token count is 3,047 across the A1 evaluation tiers.

The normalized store size tracer remains small: `ast-store-size.json` records 13 nodes / 7,469 bytes
for the real fixture and the large-store test protects the O(n) builder path.

## What Shipped From The Restructure

Only Move 1 shipped:

- `edgeRels` includes the dependency role vocabulary (`Subject`, `Object`, `Modifier`, `Oblique`,
  etc.).
- Tokens emit typed dependency head edges alongside `attrs.head` and `attrs.role`.
- Fusion confidence is diagnostics-graded: start `1.0`, subtract `info=0.125`, `warn=0.25`,
  `error=0.5`, floor `0.125`.

Moves 2-4 did not ship. The product-of-experts resolver, grammar-as-authority wiring, and
first-class arbitration provenance were dropped after #91/#92. See #88 for the arc record.

## Normalizer

The spec-register normalizer is shipped as reviewed data, not a runtime LLM dependency:

- cache: `prose-ast/04-any-english/normalizer/spec-register.normalizations.json`;
- docs: `prose-ast/04-any-english/normalizer/README.md`;
- deterministic gate reads the cache only;
- unalignable/stale entries fail loud and fall back to raw parse.

The committed normalizer report shows 8 cache entries, 8 applied sentences, 0 fallbacks, and
`confidentWrongTokens: 0` for the normalizer invariant.

## Override Flag

The imperative leading-POS override remains useful as a diagnostic/experiment flag, but it is not
the default. The default-flip goal was dropped after the architecture and probe reviews. The gate
design is kept at `docs/design/imperative-detection-gate.md` as historical/default-off
documentation.

## Document vs Store

The rich `Document` is canonical for parser output. It carries typed nodes, structural child edges,
typed dependency head edges, diagnostics, confidence, and provenance.

`AstStore` is a navigation projection for query/traversal. Move-1 parity is intentionally deferred:

- tree attrs: `pos`/`tag`/`morph`;
- store attrs: `upos`/`xpos`/`feats`;
- tree token ids: `t1`, `t2`, ... per sentence;
- store token ids: `s1:t1`, `s1:t2`, ...;
- tree dependency: typed edges plus attrs;
- store dependency: attrs/indexes today.

## Historical Records

- Arc record / salvage ruling: #88.
- Move 1 implementation: #90.
- Product-of-experts falsification: #91.
- Grammar-as-arbiter reprobe: #92.
- Architecture panel record: `docs/design/parser-architecture-review.md`.
