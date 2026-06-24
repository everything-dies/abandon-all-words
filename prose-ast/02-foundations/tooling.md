# 02 · Tooling — software that can actually produce the categorization

> Companion to [`formal-english-landscape.md`](formal-english-landscape.md). That doc named the
> *formalisms*; this one names the **running tools** that emit deep linguistic structure today, and
> judges each against the charter's bar: a parse that is **deep & total, typed & grammaticality-
> aware, attribute-rich, and relationally annotated**. As a standing rule, every tool links its
> project/primary source.

A blunt reality to state first: almost all of this tooling is **Python/Java**, while AAW is
**TypeScript/Node**. Three of the four integration lanes below are therefore about *how* we'd
consume them (in-process, sidecar, or LLM). §G makes the integration constraint explicit.

---

## A. End-to-end "deep parse → typed meaning" stacks (closest to the dream)

These produce something close to the target: a deep tree *plus* a logical/typed representation.

### A1. HPSG / ERG via ACE + PyDelphin — *the attribute-value-matrix dream, runnable*
The [English Resource Grammar](https://github.com/delph-in/erg) parsed by **ACE**
([sweaglesw.org/linguistics/ace](http://sweaglesw.org/linguistics/ace/)) yields **typed feature
structures** (AVMs) and a **Minimal Recursion Semantics** logical form. **PyDelphin** is the Python
toolkit that drives ACE and models the MRS/EDS/DMRS outputs as data structures.
[pydelphin repo](https://github.com/delph-in/pydelphin) ·
[docs: using ACE](https://pydelphin.readthedocs.io/en/latest/guides/ace.html) ·
[DELPH-IN](https://delph-in.github.io/docs/home/Home/). This is the single most precise "deep typed
AST of English" that runs — at the cost of coverage gaps (it rejects what it can't analyze) and a
steep formalism.

### A2. CCG parse → λ-calculus / DRS — *grammaticality-as-types, composed into a denotation*
- **depccg** — modern neural A* CCG parser (Yoshikawa et al. 2017), Python.
  [repo](https://github.com/masashi-y/depccg). Predecessors: **EasyCCG** (Lewis & Steedman 2014) and
  the **C&C parser** (Clark & Curran 2007).
- **Boxer** (Johan Bos) — takes CCG derivations and produces **DRSs** (Discourse Representation
  Structures), with pronoun/presupposition resolution — i.e. anaphora handled (AAW's "rides
  forward"). [Bos' page](https://www.let.rug.nl/bos/) · the C&C+Boxer pipeline.
- **ccg2lambda** — composes logical formulas from CCG trees via λ-calculus templates.
  [repo](https://github.com/mynlp/ccg2lambda). Background: Artzi's
  [semantic-parsing-with-CCG tutorial](https://yoavartzi.com/tutorial/).

### A3. Grammatical Framework (GF) — *the spec **is** a program*
GF parses English (via the **Resource Grammar Library**) into a **typed abstract syntax** and can
linearize back — the abstract syntax *is* the deep typed tree, and grammaticality is type-correctness
in a dependent type theory. Runtimes (PGF) exist for Haskell/C/Python/Java (and JS builds), which
matters for integration. [GF](https://www.grammaticalframework.org/) ·
[RGL synopsis](https://www.grammaticalframework.org/lib/doc/synopsis.html).

---

## B. Practical industrial pipelines (broad & robust, shallower per layer)

The workhorses. None alone hits "total deep typed tree," but together they cover tokenization →
morphology → POS → lemma → dependency/constituency → NER, with good English accuracy and real
maintenance.

| Tool | Gives you | Notes |
|---|---|---|
| **[spaCy](https://spacy.io/)** | tokens, POS, morphology, lemma, **UD dependencies**, NER, custom pipeline components | the practical default; extensible; `spacy-transformers`; constituency via benepar (below) |
| **[Stanza](https://stanfordnlp.github.io/stanza/)** (Stanford) | neural UD: POS, morph, lemma, deps; multilingual | biaffine dependency parser; good accuracy |
| **[Stanford CoreNLP](https://stanfordnlp.github.io/CoreNLP/)** (Java) | constituency + dependencies + coref + NER + more | mature; JVM |
| **[NLTK](https://www.nltk.org/)** | teaching kit **+** a **CCG module**, feature-based CFG (FCFG) + chart parsers, and corpus readers for WordNet/VerbNet/FrameNet/PropBank | best for *prototyping our own grammar* and loading the lexical resources as data |
| **[benepar](https://github.com/nikitakit/self-attentive-parser)** (Berkeley Neural Parser) | **constituency** trees, Penn-Treebank-style | Kitaev & Klein 2018; plugs into spaCy |
| **[supar](https://github.com/yzhangcs/parser)** | biaffine dependency / constituency / **semantic-dependency** parsers | research-grade, composable |
| **[UDPipe](https://ufal.mff.cuni.cz/udpipe)** / **[Trankit](https://github.com/nlp-uoregon/trankit)** | full UD pipelines | UDPipe has a C++/REST core (friendlier to non-Python) |

---

## C. Per-layer specialists (compose into the tree)

The deep tree is a *stack* of analyses. The charter's "lots of metadata about how nodes connect"
is exactly these layers laid over one another.

- **Constituency** (nesting / phrase structure): benepar, Berkeley, CoreNLP.
- **Dependency** (typed edges between words, UD): spaCy, Stanza, supar, UDPipe.
- **Semantic Role Labeling** (the verb's argument structure ↔ §C of the landscape doc —
  VerbNet/PropBank/FrameNet): **AllenNLP** SRL (BERT, PropBank) [allennlp.org](https://allennlp.org/);
  **open-sesame**/SEMAFOR for FrameNet [open-sesame](https://github.com/swabhs/open-sesame). This is
  what tells you *"Select"* takes a chooser + an option + a target-field, in order.
- **Coreference / anaphora** (AAW's "the experiment rides forward"): AllenNLP coref (Lee et al.
  2017), **[fastcoref](https://github.com/shon-otmazgin/fastcoref)**,
  **[coreferee](https://github.com/richardpaulhudson/coreferee)** (spaCy).
- **AMR** (rooted meaning graphs): **[amrlib](https://github.com/bjascob/amrlib)** (spaCy ext.),
  **SPRING** (seq2seq), **[IBM transition-amr-parser](https://github.com/IBM/transition-amr-parser)**.
- **DRS** (DRT — anaphora-native meaning): Boxer (A2), neural DRS parsers
  ([Neural_DRS](https://github.com/RikVN/Neural_DRS)), data from the **Parallel Meaning Bank**
  ([pmb.let.rug.nl](https://pmb.let.rug.nl/)).
- **Lexicons as queryable data**: WordNet, VerbNet, FrameNet, PropBank frames — all loadable through
  NLTK or their own distributions (links in the landscape doc §C).

---

## D. The LLM "big door" — structured parse into a typed schema, made reliable

The other lane: have an LLM emit the deep typed tree directly, but **constrain decoding to a formal
grammar/schema** so the output is guaranteed well-formed — turning AAW's parked "deterministic vs
LLM" question into **"deterministic *type system*, LLM-filled *parse*."**

- **Grammar-constrained decoding (GCD)** masks, at each token, everything that can't continue a valid
  parse of a supplied grammar — so the model *cannot* emit an off-grammar tree.
- Tools: **llama.cpp GBNF** [grammars](https://github.com/ggml-org/llama.cpp/tree/master/grammars) ·
  **LLGuidance** (Lark-style CFG + JSON-schema; backend for Guidance)
  [repo](https://github.com/guidance-ai/llguidance) ·
  **[Outlines](https://github.com/dottxt-ai/outlines)** · **[Guidance](https://github.com/guidance-ai/guidance)**
  · **[LMQL](https://lmql.ai/)** · **[XGrammar](https://github.com/mlc-ai/xgrammar)** (default
  structured-output backend in vLLM/SGLang).
- Theory/limits: Park et al. 2025, *Flexible and Efficient Grammar-Constrained Decoding*
  ([arXiv:2502.05111](https://arxiv.org/abs/2502.05111)).
- **Why it fits AAW:** it is **language-agnostic** (an HTTP/JSON boundary — no Python in our
  process), and it can target *whichever* shape we pick in step 03 by expressing that shape as the
  grammar. The deterministic type checker then validates/normalizes what comes back.

---

## E. Grammar-engineering toolkits (if we author our own grammar/type system)

If the decision is to *define* AAW's category system rather than adopt one:

- **GF** — write the abstract syntax (our types) + a concrete syntax for (controlled) English.
- **NLTK feature grammars (FCFG)** + Earley/chart parser — fastest way to prototype a typed grammar.
- **LKB / TRALE / ALE** — HPSG unification grammar engineering (heavy).
- **[tree-sitter](https://tree-sitter.github.io/tree-sitter/)** — if we target a *controlled* English
  subset with a hand-written CFG: fast, incremental, in-process, with JS/WASM bindings (native fit
  for Node). Not deep linguistics, but the right tool for "AST instead of grep" over a constrained
  grammar — and it connects directly to the standalone-library ambition (README §4b).

---

## F. How tools map to the three candidate *shapes* (the step-03 fork)

| If step 03 picks… | the natural tool lane is… |
|---|---|
| **CCG** (typed combinators, grammaticality = type-check) | depccg → ccg2lambda / Boxer (→ DRS) |
| **HPSG / AVM** (XML-with-attributes) | ERG + ACE + PyDelphin (→ MRS) |
| **Universal Dependencies** (relation graph) | spaCy or Stanza (+ SRL/coref specialists) |
| **GF / spec-as-program** | GF RGL (abstract syntax = the tree) |
| **author our own** | tree-sitter (controlled subset) or NLTK FCFG / GF |

The **LLM grammar-constrained lane (§D) cross-cuts all of them** — whichever shape wins, its grammar
can be handed to a constrained decoder, which is also the cleanest fit for our TypeScript runtime.

---

## G. Reading for AAW

- **Integration constraint is real.** The deep-linguistics tools (ERG/ACE, depccg, AllenNLP, Stanza,
  amrlib) are Python/Java. Consuming them means a **sidecar service** (HTTP/gRPC), which is fine for
  research and reference but heavy for a library. The two lanes that fit Node *in-process* are
  **tree-sitter** (controlled-grammar CFG) and **GF** (JS/WASM runtime); the lane that sidesteps the
  language gap entirely is **LLM grammar-constrained decoding** (HTTP/JSON).
- **Likely hybrid.** Borrow the **type vocabulary** from CGEL/CCG (the landscape doc), use mature
  parsers (ERG, depccg) as **gold-standard oracles to validate against**, and produce the working
  parse via either a controlled grammar (tree-sitter/GF) or the **LLM big door constrained to that
  grammar** — with a deterministic type checker as the gate.
- **Don't boil the ocean.** Step 03 (pick the shape on one sentence) should precede any tool
  adoption; the table in §F means the shape decision *is* most of the tool decision.

---

## References / tools (consolidated)

- ERG: https://github.com/delph-in/erg · ACE: http://sweaglesw.org/linguistics/ace/ · PyDelphin: https://github.com/delph-in/pydelphin · DELPH-IN: https://delph-in.github.io/docs/home/Home/
- depccg (Yoshikawa et al. 2017): https://github.com/masashi-y/depccg · ccg2lambda: https://github.com/mynlp/ccg2lambda · Boxer (Bos): https://www.let.rug.nl/bos/ · CCG semantic-parsing tutorial (Artzi): https://yoavartzi.com/tutorial/
- GF: https://www.grammaticalframework.org/ · RGL: https://www.grammaticalframework.org/lib/doc/synopsis.html
- spaCy: https://spacy.io/ · Stanza: https://stanfordnlp.github.io/stanza/ · CoreNLP: https://stanfordnlp.github.io/CoreNLP/ · NLTK: https://www.nltk.org/
- benepar (Kitaev & Klein 2018): https://github.com/nikitakit/self-attentive-parser · supar: https://github.com/yzhangcs/parser · UDPipe: https://ufal.mff.cuni.cz/udpipe · Trankit: https://github.com/nlp-uoregon/trankit
- AllenNLP: https://allennlp.org/ · open-sesame (FrameNet SRL): https://github.com/swabhs/open-sesame · fastcoref: https://github.com/shon-otmazgin/fastcoref · coreferee: https://github.com/richardpaulhudson/coreferee
- amrlib: https://github.com/bjascob/amrlib · IBM transition-amr-parser: https://github.com/IBM/transition-amr-parser · Neural DRS: https://github.com/RikVN/Neural_DRS · Parallel Meaning Bank: https://pmb.let.rug.nl/
- LLM constrained decoding: llama.cpp GBNF https://github.com/ggml-org/llama.cpp/tree/master/grammars · LLGuidance https://github.com/guidance-ai/llguidance · Outlines https://github.com/dottxt-ai/outlines · Guidance https://github.com/guidance-ai/guidance · LMQL https://lmql.ai/ · XGrammar https://github.com/mlc-ai/xgrammar · Park et al. 2025 https://arxiv.org/abs/2502.05111
- tree-sitter: https://tree-sitter.github.io/tree-sitter/

## Appendix - Codex grilling comments (2026-06-24)

> [!IMPORTANT]
> Separate "tool as data producer" from "tool as AST authority" in every option. ERG, depccg,
> spaCy, Stanza, SRL, AMR, and LLM parsers can be valuable annotation producers or comparison
> oracles, including in-process when bridged cleanly, but the owned TS fusion/type/precision gate
> must remain the component that decides the canonical AST shape.

> [!WARNING]
> Grammar-constrained decoding guarantees that the model emits a well-formed tree, not that it emits
> the right tree. That distinction must stay visible. The deterministic validator can reject invalid
> structure; it cannot magically prove the model chose the correct attachment, scope, or referent.

> [!NOTE]
> For AAW, a parser's output format matters as much as parser accuracy. A tool that produces a
> linguistically impressive artifact but cannot preserve Markdown source anchors, expose ambiguity,
> or produce user-facing diagnostics is not a good fit for normalization.

> [!TIP]
> Run a tool bake-off only after Step 03 defines the desired artifact. Score each candidate on:
> artifact shape, source-span fidelity, ambiguity representation, determinism, explainability,
> TypeScript integration, latency, package footprint, license, and how easily it can be used as a
> fixture oracle without entering the shipped core.
