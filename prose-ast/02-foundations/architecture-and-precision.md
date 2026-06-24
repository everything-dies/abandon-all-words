# 02 · Architecture & precision — best-of-breed analyzers, bridged, into an owned engine

> Companion to [`build-and-integration-strategy.md`](build-and-integration-strategy.md), **refining
> its priority order** per Fernando's clarification. Two corrections drive this doc:
>
> 1. **Precision *and* performance are co-equal, first-class non-negotiables.** If the AST is not
>    reliable, the library is garbage; if it is too expensive to compute, it has no appeal — the
>    target use is batch-analyzing **hundreds to thousands of documents**, so per-document cost is a
>    hard gate, not a nicety (§4). "Audit every dependency" is **not** the gate — auditability applies
>    to the *owned engine* (the soul), not a veto on best-of-breed data producers.
> 2. **Fernando owns the engine, not necessarily the linguistic analysis.** Best-in-class foreign
>    tools that are simply the best at their narrow game (tokenize, categorize, calculate, parse
>    strings) should be **bridged (e.g. via WASM) and consumed as *data*** in TS-land, which then
>    continues the work. This is a greenfield project: if such strategies considerably improve or
>    *guarantee* performance/precision, adopt them from the start.

## 1. The architecture — a layered annotation pipeline with an owned fusion engine

The shape is a well-trodden one in NLP: a pipeline where each stage is a best-in-class **annotator**
that enriches a shared structure with a **layer of stand-off annotation** (annotations kept as data,
separate from the raw text, referencing spans). This is exactly the model of **Apache UIMA**'s CAS
([uima.apache.org](https://uima.apache.org/)) and **Stanford CoreNLP**'s AnnotationPipeline
([CoreNLP pipelines](https://stanfordnlp.github.io/CoreNLP/pipelines.html)); the Parallel Meaning
Bank's "meaning banking" stacks layers the same way
([Thirty Musts for Meaning Banking](https://arxiv.org/abs/2005.13421)).

AAW's twist: **the final assembly is owned and typed.**

```
raw markdown
  │
  ├─[bridged best-of-breed analyzers, each emits a DATA layer]────────────┐
  │   tokenize · morphology/lemma · POS · supertag · constituency ·       │  (foreign,
  │   dependency(UD) · SRL · coreference · …                              │   bridged,
  │                                                                       │   as data)
  ▼                                                                       ▼
  OWNED TS FUSION ENGINE  ──►  deep typed AST  (grammaticality-checked, span-anchored,
   • fuses the layers                            confidence-tagged, fail-loud on doubt)
   • applies the type system / grammar
   • arbitrates disagreements, measures precision
```

**Division of labor (this is the reconciliation of "I own the parser"):**

| Owned in TS (the soul) | Consumed as data from foreign tools |
|---|---|
| the AST schema (node types, attributes, edges) | tokenization, morphology, lemmas |
| the type system / grammaticality rules | POS / supertags / NER (statistical) |
| layer **fusion** + disagreement arbitration | constituency & dependency structure |
| precision gate, confidence, fail-loud | semantic roles (SRL), coreference |
| the downstream binding/denotational work | (optionally) full HPSG/CCG analyses |

The foreign tools do the statistical heavy-lifting where they're best in the world; TS owns the
*structure, the types, the fusion, and the reliability*. The soul is the **fusion engine + type
system + AST + precision gate**, not a from-scratch English grammar.

## 2. Bridgeability matrix — what can actually run in-process

Not everything bridges. The decisive question per tool is its **core language**: Rust/C/ONNX bridge
into Node in-process (via WASM or native bindings); pure Python/Java is sidecar-bound. Greenfield, we
should *prefer the bridgeable best-of-breed*.

| Layer | Best-in-class example | Core | In-process path | Verdict |
|---|---|---|---|---|
| Tokenization | **HF tokenizers** | Rust | napi bindings + **WASM** (`unstable_wasm`, upstreamed) | ✅ today |
| Morphology / lemma | **lindera**; UDPipe; spaCy | Rust / C++ / Py | lindera→WASM; UDPipe C++→WASM (port) | ✅ / ⚠️ / ❌ |
| POS · supertag · NER | any token-classification model | **ONNX** | onnxruntime-node / transformers.js (WASM/WebGPU) | ✅ today |
| Constituency | benepar | PyTorch | export to ONNX | ⚠️→✅ |
| Dependency (UD) | spaCy / Stanza | PyTorch | export to ONNX | ⚠️→✅ |
| CCG supertag + parse | depccg | Py + **C++** core | supertagger→ONNX; C++ search→WASM (port) | ⚠️ partial |
| HPSG (ERG) | **ACE** | **pure C** | Emscripten / WASI-SDK → WASM | ⚠️ feasible, **unproven (spike)** |
| SRL | transformer SRL / AllenNLP | PyTorch | export to ONNX | ⚠️→✅ |
| Coreference | transformer coref (cf. `spacy_coref`) | **ONNX** | onnxruntime-node | ✅ today |
| Typed grammar | **GF** RGL | Haskell→PGF | PGF embeddable in JS/TS | ✅ today |
| Embeddings | finalfusion / fastText | Rust / C | WASM | ✅ today |

**The two universal bridges:** (1) **ONNX** for every neural/statistical layer — export the best
model once, run it in-process via `onnxruntime-node`/transformers.js; (2) **Rust→WASM/napi** for the
Rust-core tools. C-core symbolic parsers (**ACE/ERG**) are *plausibly* WASM-compilable (pure C +
Emscripten/WASI-SDK) but **unproven — a worthwhile early spike** if we want gold HPSG structure
in-process. Only pure-Python rule-based glue is genuinely sidecar-bound.

## 3. Precision — the non-negotiable, made measurable

"Reliable AST or the library is garbage" means precision must be **engineered and continuously
measured**, never assumed. Five mechanisms:

1. **Gold-standard evaluation from day one.** Stand up a precision harness against published
   treebanks and their standard metrics:
   - Dependency: **UAS / LAS** vs **[Universal Dependencies](https://universaldependencies.org/)** treebanks.
   - Constituency: **PARSEVAL** labeled-bracket F1 (EVALB) vs Penn Treebank.
   - CCG: labeled dependency F1 vs **CCGbank**.
   - HPSG: **EDM** (Elementary Dependency Match) vs **DeepBank/Redwoods** (ERG gold).
   - Meaning graphs: **Smatch** (AMR, [Cai & Knight 2013](https://aclanthology.org/P13-2131/)),
     DRS F1 vs the **[Parallel Meaning Bank](https://pmb.let.rug.nl/)**.
   A node type we cannot score against gold is a node type we cannot claim is precise.
2. **Cross-analyzer agreement / ensembling.** Run >1 best-in-class producer per critical layer;
   agreement is a free confidence signal, disagreement a flag to resolve or surface.
3. **Grammaticality arbitration by the owned type system.** The engine's grammar rejects fusions
   that don't type-check — catching statistical errors symbolically (the CCG "doesn't compose ⇒
   wrong" property as a *consistency check* over the imported layers).
4. **Fail loud on uncertainty.** A precise AST is *honest about doubt*: nodes carry confidence, and
   low-confidence/ambiguous structure is **marked, not silently emitted as fact** (consistent with
   AAW's existing "fail loud if unfounded" ethos). A confidently-wrong AST is the failure mode that
   makes the library garbage; an AST that flags what it's unsure of does not.
5. **Regression-gated.** Precision metrics are CI gates; the [`01-current-state`](../01-current-state/)
   baseline table is the first regression target — it must get *richer and correct*, provably.

## 4. Performance — a first-class gate at scale (hundreds–thousands of documents)

The intended use is **batch analysis of hundreds to thousands of documents per run**, so the metric
is **throughput (docs/sec)** and the dominating cost is **per-document**. If the deep AST is too
expensive to compute, the library has no appeal no matter how precise it is. Six levers, designed in
from the start:

1. **Tiered computation — the decisive lever.** A **cheap deterministic hot path** (tokenize +
   Markdown structure + controlled-grammar parse, all in-process, sub-millisecond to low-millisecond
   per document, **zero model inference**) clears the bulk of the AAW Human Spec register. Expensive
   neural/LLM layers are a **cost-gated fallback**, invoked *only* on ambiguity, out-of-grammar
   input, or an explicit deep query. A controlled register rarely needs the heavy tier — so most
   documents never pay for it.
2. **Batch amortization.** Model *load/deserialize* (the seconds-scale ONNX cost) is **one-time per
   run, not per document**; per-inference latency and batching dominate at scale. Batch sentences
   across documents to fill GPU/WASM-SIMD throughput.
3. **Parallelism.** Batch work is embarrassingly parallel — `worker_threads`, a Rust core with
   rayon, or WASM in workers — giving near-linear scaling across cores.
4. **Model economy.** When the heavy tier *is* needed, prefer quantized (`q8`/`q4`) or distilled
   models and WebGPU where available; pick the **smallest model that clears the precision gate**.
5. **LLM strictly off the hot path.** Per-call latency and cost make LLM-per-document at
   thousands-scale a non-starter; the LLM "big door" is offline/bootstrap/rare-fallback only.
6. **Caching + incrementality.** Stand-off layers are independently cacheable by content hash;
   unchanged documents are skipped; tree-sitter-style incremental reparse covers the structural
   skeleton. In-process WASM (no IPC hop, no sidecar runtime) is also why the §2 bridgeability matrix
   doubles as a performance ranking.

**A performance budget is a CI gate, co-equal with the precision gate** (§3): a target ms/document
(or docs/sec) on the deterministic path, plus a cap on the heavy-tier invocation rate.

**Convergence worth noting:** performance-at-scale *reinforces* the controlled-register direction
(the Codex grilling's `[!WARNING]`). The same narrow register that makes the parse precise and
auditable also makes it **cheap** — the heavy best-of-breed tier exists for coverage *beyond* the
register, gated by cost. Precision, performance, and auditability point the same way.

## 5. What to prototype first (proving precision + the bridge early)

A thin vertical slice that de-risks both non-negotiables at once: take **one sentence today's tagger
botches** (e.g. *"Select 'Conversion' as the Experiment Objective"*) and run it through a **real
bridged pipeline** — HF tokenizers (WASM) → an ONNX POS/dependency model (`onnxruntime-node`) →
**owned TS fusion** into a typed AST — then **score that AST against a gold parse**. Success
criteria: (a) the bridge runs in-process, (b) the fused AST is measurably correct, (c) we feel the
fusion ergonomics. This slots in as a spike alongside the step-03 shape derivation; the shape
decides the *fusion target*, this proves the *machinery*.

## References / tools

- Architecture: Apache UIMA https://uima.apache.org/ · CoreNLP pipelines https://stanfordnlp.github.io/CoreNLP/pipelines.html · Meaning banking https://arxiv.org/abs/2005.13421
- Bridges: HF tokenizers (Rust, WASM) https://github.com/huggingface/tokenizers · tokenizers→WASM writeup https://blog.mithrilsecurity.io/porting-tokenizers-to-wasm/ · onnxruntime-node https://onnxruntime.ai/ · transformers.js https://huggingface.co/docs/transformers.js/index · lindera https://crates.io/crates/lindera · rust-bert https://github.com/guillaume-be/rust-bert · finalfusion https://lib.rs/crates/finalfusion · ACE (C) https://sweaglesw.org/linguistics/ace/ · Emscripten https://emscripten.org/ · WASI SDK https://github.com/WebAssembly/wasi-sdk · GF embedding https://www.grammaticalframework.org/
- Precision: Universal Dependencies https://universaldependencies.org/ · Smatch (Cai & Knight 2013) https://aclanthology.org/P13-2131/ · DeepBank/Redwoods (DELPH-IN) https://delph-in.github.io/docs/home/Home/ · Parallel Meaning Bank https://pmb.let.rug.nl/ · CCGbank https://aclanthology.org/J07-3004/

## Appendix - Codex grilling comments (2026-06-24)

> [!IMPORTANT]
> "Precision" needs an AAW-local definition in addition to public treebank metrics. UD LAS, CCGbank
> F1, EDM, and Smatch measure upstream linguistic layers; they do not directly measure whether the
> fused AST answers AAW binding questions correctly. Add a hand-labeled AAW gold set for mood,
> polarity, modality, guard scope, verb/value/role attachment, source anchors, ambiguity, and
> diagnostics.

> [!WARNING]
> Avoid "guarantee precision" as product language. Bridged analyzers and ONNX models are still
> statistical or externally authored components. The guarantee can be: the owned engine rejects,
> flags, or lowers confidence when evidence conflicts or fails to type-check. Silent confidence is
> the failure mode.

> [!NOTE]
> Stand-off annotation only works if the coordinate system is nailed down first. Markdown source
> spans, normalized text spans, token offsets, quoted strings, table cells, and heading/list context
> all need a stable mapping. Otherwise the best analyzer layers will not compose reliably.

> [!TIP]
> The first spike should include more than one sentence. Keep `Select "Conversion" as the Experiment
> Objective`, but add one negation/naming sentence and one guard/anaphora sentence. One sentence can
> prove the bridge runs; three sentences start proving the architecture survives the real AAW
> register.

> [!CAUTION]
> Every bridged data producer needs a contract: version, model/hash, license, size, cold-start cost,
> deterministic settings, output schema, confidence semantics, and failure behavior. Otherwise the
> fusion engine will inherit hidden instability from its inputs.
