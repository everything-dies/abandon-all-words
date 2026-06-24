# Step 02 — Foundations research

**Goal:** find the foundations for a deep, typed, grammaticality-aware parse — answering two
questions raised by [step 01](../01-current-state/):

1. **Where does the category system come from?** What are the academic *specs of English* — the
   formalisms that categorise prose deeply, type it, and decide grammaticality ("a verb combines
   with specific word-types in a specific order, else not compliant")?
2. **What tooling can actually produce that categorization?** Which parsers/toolkits exist today
   that emit this kind of laser-detailed structure, and how do they fit a TypeScript codebase?
3. **How do we build it, in what language, under a strict audit?** Can other languages / WASM
   "bridges" assist; is a from-scratch TypeScript build sane; where do LLMs fit?

**Documents**

- [`formal-english-landscape.md`](formal-english-landscape.md) — the *theory*: descriptive specs
  (CGEL), the three formal shapes (HPSG/ERG feature structures, CCG typed combinators, Universal
  Dependencies), the lexical layer (VerbNet/PropBank/FrameNet), the meaning layer
  (Montague/MRS/DRT/AMR), and prior art (tree-sitter/CodeQL; CNL/ACE/Gherkin; GF). Fully cited.
- [`tooling.md`](tooling.md) — the *software*: the running parsers and toolkits that produce this
  categorization (ERG/ACE, depccg/Boxer, GF, spaCy/Stanza, SRL/coref/AMR/DRS specialists), the
  LLM grammar-constrained "big door," and the TypeScript-vs-Python integration reality.
- [`build-and-integration-strategy.md`](build-and-integration-strategy.md) — the *build decision*:
  the four polyglot/WASM bridge mechanisms, the sanity of a from-scratch TypeScript build, and
  where LLMs fit — all scored against the strict-audit bar that the library's soul demands.

**Open decision (becomes step `03-…/`):** pick the *shape* of tree that matches the picture in
Fernando's head by hand-deriving one sentence three ways — CCG vs HPSG/AVM vs UD — on a sentence
today's tagger gets wrong (e.g. *"Select 'Conversion' as the Experiment Objective"*). That fork
also selects the tooling lane in `tooling.md §F`.
