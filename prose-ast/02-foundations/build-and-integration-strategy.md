# 02 · Build & integration strategy — polyglot bridges, from-scratch TypeScript, and LLMs

> Companion to [`tooling.md`](tooling.md), which ended (§G) on the blunt fact that the deep-
> linguistics tooling is Python/Java while AAW is TypeScript. This doc answers the follow-up
> Fernando raised: **can other languages assist us (WebAssembly, "bridges")? How sane is writing
> this from scratch in TypeScript? Where do LLMs fit?** — all judged against the governing
> requirement: this is the **library's soul, so it must sit on a very strict audit.**
>
> **⚠️ Priority correction (see [`architecture-and-precision.md`](architecture-and-precision.md)).**
> Fernando later clarified the ordering: **precision and performance are co-equal, first-class
> non-negotiables** (the target is batch-analyzing hundreds–thousands of documents), and "audit"
> governs the *owned engine* — it is **not** a
> veto on consuming best-of-breed foreign analyzers as bridged runtime data. So §0's "auditability
> first" and §6's "foreign parsers = dev-time oracles only" are **superseded**: best-in-class
> analyzers with Rust/C/ONNX cores are endorsed as **in-process, bridged data producers**. Read this
> doc for the *mechanisms* (the four bridges, from-scratch sanity, LLM placement); read
> `architecture-and-precision.md` for the *decided architecture and priority*.

## 0. The governing criterion — auditability first

Because this is the soul, the top-ranked criterion is **auditability**: can a reviewer fully
understand, trust, and re-derive what the parser does? Concretely that means **deterministic**
(same input → same tree), **inspectable** (no opaque core), **owned** (we can read every rule),
**testable against oracles**, and a **small, single audit surface**. Coverage, performance, and
build cost matter — but they rank *below* audit for the core. (They can rank higher for *optional*
accelerators that sit outside the audited core.)

This reframes every option below as: *how much of it can a reviewer actually audit?*

---

## 1. The four ways to get "another language" into a TS library

This answers the "WebAssembly / bridges" question directly. There are exactly four mechanisms, with
very different audit profiles.

| Mechanism | What it is | Audit profile |
|---|---|---|
| **(a) Sidecar process** | run the foreign parser (Python spaCy/depccg, the ERG via ACE) as a service; talk HTTP/gRPC/stdio-JSON | **weak** — you now audit *and ship* PyTorch/spaCy; large supply-chain + runtime surface. Fine for **dev-time oracles**, wrong for the shipped soul. |
| **(b) Native addon** | compile C/C++/**Rust** into Node via **N-API / [napi-rs](https://napi.rs/)** | medium — in-process & fast, but per-platform binaries and a native audit surface |
| **(c) WebAssembly** | compile a core to WASM and run it in-process, sandboxed | **good** *if the compiled source is auditable* — single artifact, capability-sandboxed, portable. See §1a. |
| **(d) In-process JS/WASM ML** | run neural models in Node with no Python: **[transformers.js](https://huggingface.co/docs/transformers.js/index)** + **[ONNX Runtime](https://onnxruntime.ai/)** (`onnxruntime-node`) | mixed — no foreign runtime, but the model is a **black box** (weights aren't auditable). Accelerator, not core. |

### 1a. WebAssembly, unpacked (the "bridges" Fernando half-remembered)

WASM is not one thing; the bridge tech he's thinking of is most likely the **Component Model**:

- **Compile a parser core to WASM** — e.g. **[web-tree-sitter](https://www.npmjs.com/package/web-tree-sitter)**
  (tree-sitter grammars → C → WASM, runs in Node), **GF**'s PGF embedded in JS (§3), or **our own
  Rust core** via **[wasm-bindgen](https://rustwasm.github.io/wasm-bindgen/)** /
  **[Emscripten](https://emscripten.org/)**. In-process, sandboxed, one portable artifact.
- **The WebAssembly Component Model + WIT + WASI 0.2** — the *standard* cross-language bridge
  (WASI 0.2 stable since Jan 2024). You declare an interface in **WIT** (strings, records, enums,
  results, resources), implement the component in *any* language, and compose across languages
  through a typed contract — not C-ABI hacks. **[jco](https://github.com/bytecodealliance/jco)**
  transpiles components for JS/Node; **[Extism](https://extism.org/)** is a batteries-included
  plugin/bridge framework over WASM with host SDKs in many languages.
  [component-model docs](https://component-model.bytecodealliance.org/) · [wasi.dev](https://wasi.dev/)
- **Pyodide / WASI-Python** — CPython compiled to WASM, runs in Node, and the scientific stack
  (NumPy/SciPy/scikit-learn) is ported. **But:** the full bundle is ~**170 MB** (core ~6.4 MB),
  spaCy-in-Pyodide is unproven, and it drags CPython into your process. **Not viable** for a lean,
  auditable soul. [pyodide.org](https://pyodide.org/)

**Audit read on WASM:** it *improves* auditability vs a sidecar (sandboxed, single artifact, no
network dependency) **only if** what you compiled in is itself auditable. WASM-wrapping spaCy is
still auditing spaCy. WASM-wrapping *our own Rust grammar engine* is excellent.

---

## 2. Is a from-scratch TypeScript build sane?

Yes — but only if we cut "the parser" into its two very different halves and refuse to rebuild the
wrong one.

**Half 1 — the grammar & lexicon of English** (the decades of work in the ERG and CCGbank). **Do not
rebuild this from zero.** Instead:
- target a **controlled English subset** (the register AAW specs actually use) — a grammar small
  enough to *own and total*; this is the Controlled Natural Language route (landscape doc §E); **or**
- **import existing lexical resources as data** — WordNet/VerbNet/FrameNet/PropBank are databases,
  language-agnostic, loadable from TS; **or**
- **borrow GF's English Resource Grammar** as the grammar (§3).

**Half 2 — the parse engine** (a chart/Earley/CYK parser, or a CCG combinator type-checker, or an
HPSG-style feature-structure unifier, plus the AST builder). **This is very feasible in TS.** It's
classic, well-documented CS — a few thousand lines — and rebuilding it yields the *most auditable
artifact that exists*: every rule is reviewable code we own, deterministic, no foreign runtime,
single-language audit surface, living natively in the current **[Effect-TS](https://effect.website/)**
codebase.

**Verdict:** from-scratch TS is **sane and arguably ideal for the auditable core — provided it is
scoped to a controlled grammar.** The risk was never TypeScript-the-language; it's **scope** — trying
to cover *unrestricted* English from scratch (that's the multi-decade trap). For AAW's constrained
spec register, a hand-written, fully-typed, fully-tested grammar + engine is the strongest audit
story available.

Where TS is genuinely weak: heavy ML (neural supertagging/disambiguation) and the giant pretrained
grammars. Those become **optional accelerators/oracles**, not the core. (Note: TS's own type system
can brand category types for compile-time checks on the fixed parts, but categories are best modeled
as runtime data validated by the engine; **Rust** would give stronger static guarantees — §4.)

---

## 3. GF — the middle path worth naming

**Grammatical Framework** sits between "from scratch" and "adopt a black box": the grammar is a
**typed declarative program** (auditable as source), English already exists in its Resource Grammar
Library, and a compiled grammar (**PGF**) is **embeddable in JS/TypeScript** (also C#, Java, Python,
Haskell) — so it can run **in-process** in Node, no sidecar.
[GF](https://www.grammaticalframework.org/) ·
[embedding grammars](https://inariksit.github.io/gf/2019/12/12/embedding-grammars.html).
Cost: learning GF and trusting the RGL; payoff: a runnable, fairly-inspectable "spec of English as a
program" without rebuilding one.

---

## 4. Where LLMs fit (and the audit tension)

LLM-as-parser, even with grammar-constrained decoding (tooling.md §D), guarantees **well-formedness,
not correctness**, is **non-deterministic**, and is a **black box** — so it can **never be the
audited soul.** But it is excellent *around* the core:

1. **The "big door" fallback** — input outside the controlled grammar is handed to the LLM, which
   returns a **typed** tree the deterministic engine then *validates* (rejecting/normalizing). The
   LLM proposes; the audited core disposes.
2. **Bootstrapper** — propose lexicon/grammar entries for human review (accelerates Half 1).
3. **Oracle / test generator** — generate adversarial sentences and candidate parses to test the
   core against.
4. **Disambiguation advisor** — rank analyses the core found ambiguous; the core still decides.

This is precisely AAW's parked *"deterministic resolution vs the LLM big door"* question, and it fits
the binding-as-denotational-semantics vision: **the LLM as a typed, inspectable effect at the
boundary**, not a hidden dependency in the middle.

---

## 5. The strict-audit scoreboard

★ = weak … ★★★★★ = strong. "In-proc" = runs inside Node without a sidecar.

| Option | Audit | Determinism | In-proc | Eng. coverage | Build cost | TS-fit |
|---|---|---|---|---|---|---|
| **From-scratch TS** (controlled grammar) | ★★★★★ | ★★★★★ | ✓ | ★★★ (controlled) | ★★★ | ★★★★★ |
| **Rust core → WASM** (controlled grammar) | ★★★★ | ★★★★★ | ✓ (wasm) | ★★★ | ★★ | ★★★ (bridge) |
| **GF** (English RGL, PGF in JS) | ★★★ | ★★★★ | ✓ | ★★★★ | ★★★ | ★★★ |
| **ERG / depccg** (sidecar) | ★ | ★★★ | ✗ | ★★★★★ | ★★★★ | ★ → **oracle only** |
| **transformers.js neural parser** (in-proc) | ★ | ★★ | ✓ | ★★★★ | ★★★★ | ★★ → **accelerator** |
| **LLM constrained** | ★ | ★ | ✗/API | ★★★★★ | ★★★★ | ★★ → **fallback/bootstrap** |

The top two rows are the only ones that clear the audit bar for the *core*. Everything below the
line is valuable strictly as an **oracle, accelerator, or fallback** — never the soul.

---

## 6. Recommendation

**The soul = a deterministic, fully-owned grammar engine over a controlled English grammar**, built
where the audit is strongest. Two finalists for *where*:

- **(default) TypeScript-native** — fastest to build, single audit surface, zero bridge, lives in
  the existing Effect-TS codebase. The pragmatic best.
- **(maximalist audit) Rust core compiled to WASM** (wasm-bindgen / Component Model) — memory-safe,
  stronger static guarantees, sandboxed, portable, callable from TS. Choose this *only if* the audit
  bar truly demands Rust-grade guarantees, accepting a two-language project + the WASM bridge.

Around that core:
- **Lexical resources as data** (WordNet/VerbNet/FrameNet/PropBank) — language-agnostic imports.
- **GF English RGL** as a candidate for the grammar itself *and* as a reference.
- **ERG / depccg as offline oracles** (dev-time sidecar) to validate the core against gold parses —
  **not shipped**.
- **LLM "big door" + transformers.js** as constrained, inspectable **fallbacks** — typed effects at
  the boundary, never in the audited middle.

This composes with the **step-03 shape decision**: the chosen shape selects the engine *style*
(CCG → a combinator type-checker; HPSG → a feature-structure unifier; UD → a dependency labeller) —
all buildable in TS or Rust, all auditable.

---

## 7. Glossary — the "bridges" by name

So the terms are recognizable next time:

- **WebAssembly Component Model + WIT + WASI 0.2** — the standard typed cross-language bridge.
- **jco** — JS tooling to build/transpile WASM components. **Extism** — a WASM plugin/bridge framework.
- **wasm-bindgen / Emscripten** — Rust / C++ → WASM + JS glue. **napi-rs / N-API** — native Node addons.
- **uniffi** — generate multi-language bindings from a Rust core. **Pyodide** — CPython in WASM.
- **transformers.js + onnxruntime-node** — neural models in Node, no Python. **web-tree-sitter** —
  tree-sitter parsers as WASM. **PGF (GF)** — a compiled grammar embeddable in JS/TS.

## References / tools

- WASM Component Model: https://component-model.bytecodealliance.org/ · WASI: https://wasi.dev/ · jco: https://github.com/bytecodealliance/jco · Extism: https://extism.org/
- wasm-bindgen: https://rustwasm.github.io/wasm-bindgen/ · Emscripten: https://emscripten.org/ · napi-rs: https://napi.rs/ · uniffi: https://mozilla.github.io/uniffi-rs/
- Pyodide: https://pyodide.org/ (full bundle ~170 MB; core ~6.4 MB)
- transformers.js: https://huggingface.co/docs/transformers.js/index · ONNX Runtime: https://onnxruntime.ai/ · HF tokenizers (Rust): https://github.com/huggingface/tokenizers
- tree-sitter: https://tree-sitter.github.io/tree-sitter/ · web-tree-sitter: https://www.npmjs.com/package/web-tree-sitter
- GF: https://www.grammaticalframework.org/ · embedding grammars: https://inariksit.github.io/gf/2019/12/12/embedding-grammars.html
- Effect-TS (the codebase runtime): https://effect.website/

## Appendix - Codex grilling comments (2026-06-24)

> [!IMPORTANT]
> The recommendation is directionally strong, but "controlled grammar" has to become a written
> contract before implementation. List the supported sentence families, unsupported sentence
> families, expected diagnostics, and exact expansion policy. That contract is the audit surface.

> [!WARNING]
> From-scratch TypeScript is sane only if the scope stays controlled. The danger is not the parser
> engine; it is quietly accepting arbitrary English and then backfilling heuristics until the owned
> grammar becomes another opaque tagger.

> [!NOTE]
> Rust/WASM improves some correctness and sandboxing properties, but it also creates a two-language
> maintenance story. Choose it only if specific invariants need Rust's type/memory model. Otherwise
> TypeScript-native keeps the audit closer to the existing Effect-TS codebase.

> [!TIP]
> The clean pipeline shape to protect is: Markdown source -> `surface/v0` -> `tree/v0` -> grammatical
> parse candidates -> deterministic type/shape validation -> candidate interpretations ->
> normalization visitors. Bridged foreign analyzers may produce stand-off data layers inside that
> pipeline, but no analyzer output should become canonical until the owned fusion engine has
> validated, typed, anchored, and confidence-marked it.

> [!CAUTION]
> If the LLM fallback returns a typed tree that sits outside the controlled grammar, validation
> should fail with a diagnostic rather than normalizing it into accepted meaning. Otherwise the
> fallback becomes the real parser by pressure from edge cases.
