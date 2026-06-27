# Execution plan — any-English pipeline (DRAFT for Fernando's gate; then Codex executes)

> **Parser update (2026-06-26):** the default linguistic backend is now **Stanza** (UD-native) +
> **benepar**, not spaCy — adopted so the engine emits *true* Universal Dependencies (spaCy's
> ClearNLP-style `prep/pobj/dobj` deprels were the formalism mismatch). The spaCy references below are
> the original plan; the implemented default backend is `stanza-benepar`. A1 is built and measured;
> A1.5 coref (LingMess) + NER are shipped; the normalized store is built and proven stable at scale.

The deliverable is **one ephemeral OCI image with a CLI** — `prose-ast parse <specs/> -> <out/>` —
that bundles the TS fusion engine + the Python linguistic tools (+ optionally a local LLM), runs a
batch in parallel, writes `prose-ast/v1` ASTs, and exits. `docker run` locally; a step in DroneCI-style
pipelines on each check. No standing service.

## Workers / parallelism — carry the weight (designed in from slice 1)

A batch is hundreds–thousands of docs × heavy tools, so the pipeline is parallel end-to-end, not a
serial loop:

- **Linguistic layer (Python):** **spaCy `nlp.pipe(texts, n_process=N, batch_size=B)`** — built-in
  multiprocessing across CPU cores; each worker handles a shard of sentences. The deep grammar
  (ACE/ERG) runs as a **process pool** over shards.
- **Fusion layer (TS):** a **`worker_threads` pool** — each worker fuses a shard of documents into the
  AST in parallel; a queue distributes docs, a collector gathers results.
- **Sharding + backpressure:** documents are sharded across the pool sized to `nproc`; bounded queues
  prevent memory blow-ups on large batches.
- **Caching + incrementality:** content-hash cache so unchanged docs skip the whole pipeline on CI
  re-runs (the common case per check). Per-layer stand-off results are independently cacheable.
- **Determinism:** workers must be order-independent and reproducible (pinned model versions; LLM at
  temperature 0 / fixed seed) so the same batch yields byte-identical ASTs across runs — required for
  CI gating.

## Language bridge & binaries

TS consumes the linguistic tools **as data across a process boundary**, not via in-process FFI:

- **Default bridge: subprocess + stdio/JSON.** Node spawns long-lived worker processes (spaCy
  `nlp.pipe`), pipes text in, reads structured JSON out. Language-agnostic, isolated, trivially
  parallel (process pool); the contract (text in → AST fragment out) is stable regardless of what's on
  the other side.
- **The ephemeral container hosts the runtimes** (Python + models), so the _host_ needs nothing. This
  is why we **don't** PyInstaller/Nuitka-bundle spaCy: inside the container a compiled bundle buys
  nothing and is brittle with heavy ML deps (torch/thinc, model data) — more complexity, not less.
- **Consume native binaries directly where the best tool already _is_ one.** The deep grammar (A2) is
  **ACE**, the ERG's C parser — a native binary called over the same stdio contract (no Python).
  Likewise any Rust/native tool that beats the alternatives.
- **Reconsider a self-contained binary only for a non-Docker distribution** (a plain CLI run without a
  container) — a packaging choice weighed then; the container stays the reliable default for the ML
  stack.

## Slices (tracer bullets; each = working increment + gold + tests)

- **W0 — pnpm workspace restructure** (foundation, *first*; see [`workspaces.md`](workspaces.md)). Split
  into `@aaw/{core, markdown, prose-ast, cli, aaw}` with the DAG `core ← markdown ← prose-ast ←
  {cli, aaw}`. Pure move — behaviour/tests unchanged. **Gate:** `pnpm -r build/test/lint` green, the
  existing suite passes, no cycles. A0+ then land in `@aaw/cli` / `@aaw/prose-ast`.
- **A0 — container + skeleton.** OCI image (TS engine + spaCy `en_core_web_sm` + **benepar** + CLI).
  Reuse the Markdown coordinate seam (Slice 0). Emits a stub `prose-ast/v1` (`Document`→`Sentence`
  with spans, no linguistics yet). **Gate:** `docker run` locally *and* a `.drone.yml` step both
  produce output from a fixture; image builds reproducibly; ephemeral (exits clean). *No schema/gold
  detail needed — pure infra, can start now.*
- **A1 — robust categorization (HYBRID).** spaCy (POS/lemma/morph/**dependency**) **+ benepar
  (constituency)**, aligned on the same tokens → owned TS fusion into the v1 **hybrid AST**
  (constituency `Phrase` nesting + dependency `deprel` relations + UD token attrs), spans mapped
  through the Markdown seam. **Workers on from here.** **Gate:** a ratified gold over **real, varied
  English (incl. ungrammatical)** — exact phrase `cat` + UPOS + deprel + lemma + morph + spans; leaf
  round-trip; envelope; fail-loud. (≥2 varied examples per phenomenon.)
- **A1.5 — AAW enrichment layer.** Additive `provenance:"aaw"` attrs/edges (illocution/mood→mode,
  value/field/entity/intent, anaphora) over the UD/constituency base — designed against the binding
  layer's needs, layered incrementally (doesn't block A1).
- **A2 — grammaticality verdict.** Add the deep grammar (ERG via ACE, or a CCG parser) → `compliant /
  noncompliant / unknown` + diagnostics (where/why). Robust parse still categorizes everything (A1);
  A2 adds the ruling. **Gate:** gold pairing grammatical vs ungrammatical sentences with the expected
  verdict + diagnostic.
- **A3 — LLM residual.** Local open-weight model (llama.cpp/ollama) + **grammar-constrained decoding**
  for cases the tools miss or disagree on; `provenance:"llm"`, confidence-marked, engine-validated,
  fail-loud. **Gate:** residual cases improve without regressing A1/A2; deterministic (pinned).
- **A4 — scale.** Harden the worker pools + caching + sharding. **Gate:** throughput target on a large
  batch (docs/sec on `nproc`), and **byte-identical output across two runs** (determinism).
- **A5 — roles (optional/later).** VerbNet/PropBank/FrameNet thematic-role enrichment.
- **Normalizer front-end (candidate; prototype _after_ A1).** An LLM that canonicalizes terse spec
  language ("Open Reports." → "Open the Reports view.") **before** the general parsers, so they parse
  the domain register confidently — attacking the weakness at the front instead of recovering misses at
  the back. **Determinism by cache-and-freeze:** normalization is a pure function of the input →
  content-hash cache, run the LLM **once** offline/on-change behind a review gate, commit the frozen
  normalized text; CI reads the cache (the LLM never runs in the deterministic gate). Keep the
  **original text + spans** (annotation, not replacement); validate faithfulness, else flag + fall back
  to the raw parse (fail-loud). **Measured on the A1 gold's spec-register tier** (does it flip
  imperatives miss→match without meaning drift?). Does **not** replace A1's raw-parse + match-or-flag
  baseline/fallback.

## Roles & cadence (unchanged)

Claude owns the **schema + ratified gold + this plan + review**; Codex implements each slice in the
image/`src/` under the gold contract; Fernando gates the schema shape and issues the GO. Loop: ratify
a slice's gold → GO → Codex builds + tests + reports → review/ratify → next. Each slice can only raise
coverage (regression floor); gold is over **real English**, never the register.

## Before Codex starts

1. Fernando gates **`schema-v1.md`** (esp. dependency-primary vs hybrid; raw-UD exposure).
2. I ratify the **A0 + A1 gold** over real English.
3. Then the **A0/A1 GO** with the explicit approval line.
