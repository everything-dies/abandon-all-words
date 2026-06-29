# Step 02 — Foundations research

**Goal:** find the foundations for a deep, typed, grammaticality-aware parse — answering the
questions raised by [step 01](../01-current-state/):

1. **Where does the category system come from?** What are the academic *specs of English* — the
   formalisms that categorise prose deeply, type it, and decide grammaticality ("a verb combines
   with specific word-types in a specific order, else not compliant")?
2. **What tooling can actually produce that categorization?** Which parsers/toolkits exist today
   that emit this kind of laser-detailed structure, and how do they fit a TypeScript codebase?
3. **How do we build it, in what language, under a strict audit?** Can other languages / WASM
   "bridges" assist; is a from-scratch TypeScript build sane; where do LLMs fit?
4. **What architecture meets the non-negotiables — AST precision *and* per-document cost?** How do
   best-of-breed foreign analyzers (bridged as data) and the owned engine combine so the AST is
   reliable *and* cheap enough to batch-analyze hundreds–thousands of documents; and how are
   precision and throughput measured?

**Documents**

- [`formal-english-landscape.md`](formal-english-landscape.md) — the *theory*: descriptive specs
  (CGEL), the three formal shapes (HPSG/ERG feature structures, CCG typed combinators, Universal
  Dependencies), the lexical layer (VerbNet/PropBank/FrameNet), the meaning layer
  (Montague/MRS/DRT/AMR), and prior art (tree-sitter/CodeQL; CNL/ACE/Gherkin; GF). Fully cited.
- [`tooling.md`](tooling.md) — the *software*: the running parsers and toolkits that produce this
  categorization (ERG/ACE, depccg/Boxer, GF, spaCy/Stanza, SRL/coref/AMR/DRS specialists), the
  LLM grammar-constrained "big door," and the TypeScript-vs-Python integration reality.
- [`build-and-integration-strategy.md`](build-and-integration-strategy.md) — the *build mechanisms*:
  the four polyglot/WASM bridges, the sanity of a from-scratch TypeScript build, and where LLMs fit.
  (Its priority framing is corrected by the next doc.)
- [`architecture-and-precision.md`](architecture-and-precision.md) — the *decided architecture*:
  best-of-breed foreign analyzers bridged (WASM/ONNX) as stand-off **data** layers fused by an owned
  TS engine; the bridgeability matrix; and **precision and performance as co-equal non-negotiables**
  (batch scale: hundreds–thousands of docs), made measurable against gold treebanks and a throughput
  budget — via a cheap deterministic hot path with a cost-gated heavy tier.

**Resolved (see [`prototype/`](../prototype/) + [`03-build-contract/`](../03-build-contract/)):** the
*shape* fork (CCG vs HPSG/AVM vs UD) was answered **empirically** rather than by derivation — the
prototype validated a constituency-style typed tree that carries the binding grammar, beating the
bridge on both the core register and the tail. The next step is the build contract (step 03), not a
shape derivation.
