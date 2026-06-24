# prose-ast — a deep, typed AST for natural-language prose

> **Status:** living research record. Started 2026-06-24. Owner: Fernando Camargo Del Buono.
> **What this folder is:** the canonical, restartable home for one specific idea inside
> Abandon All Words (AAW) — *parsing a Markdown prompt into a deep, typed, grammatically-
> grounded tree* — written so that a person or an LLM with **zero prior context** can pick it
> up, understand the ambition legitimately, and continue it.

If you are an LLM or a collaborator joining cold: **read this README, then the step folders in order — [`01-current-state/`](01-current-state/), then [`02-foundations/`](02-foundations/).** Each step has its own `README.md`. Everything is self-contained and cites its sources.

---

## 1. The elevator pitch

Take a human-written Markdown document — a test spec, a prompt, any prose — and produce a tree
that is to English what a programming-language AST is to source code: **deeply nested, every node
named and typed, every node carrying attributes, every relationship between nodes labelled.** Not
a flat list of detected keywords — a real parse, as detailed and as deep as the language itself
goes, with the category system borrowed from the academic *specifications of English* rather than
invented ad hoc.

The mental image is **HTML/XML with an infinite capillarity**: nodes have names and attributes,
and nesting never bottoms out before the language does. The categories and the rules for *which
node may contain which* come from real grammar — e.g. a verb licenses specific argument types in a
specific order, and a structure that violates that is *understandable but not compliant with the
language's spec*, exactly as malformed code parses-but-doesn't-typecheck.

## 2. Fernando's request, in his words (the spirit to preserve)

Captured verbatim so the ambition doesn't drift as the docs grow:

- *"The parser would literally grab a markdown file and be able to generate a very detailed
  AST-like tree out of it. So it should simply categorize it as detailed as possible, as deep as
  possible."*
- *"The tree should remind of an HTML or XML, where the nodes can have names and attributes and
  this capillarity is infinite. **This is the entire soul of this initiative.**"*
- *"First we should search in the academia what is the closest we have for specs for the English
  language. How the verb can be combined with specific type of words, in a specific order,
  otherwise it could be understandable, but it could be not considered compliant with the language
  specs."*
- *"Lots of categorization, lots of meta data about how the nodes are connected to each other."*
- *"This entire parse is fundamental for the library I am creating, but it could be an entire
  library on its own, which could be used to do some deep analyses of any prompts. You can imagine
  the same idea of using AST on your internals instead of grep to find code."*

## 3. Our understanding (the north star, reframed)

The parser's job is to emit the **deep typed tree** and *nothing interpretive*. Everything
downstream in AAW — the binding/denotational layer, the Playwright/MSW execution — is an
*interpretation over that tree*. The tree must therefore be:

1. **Deep & total.** Categorise to the leaf; no sentence collapses to a single tag. Determiners,
   polarity, modality, prepositions, guards, mood, roles — all are nodes, not lost adverbs.
2. **Typed & grammaticality-aware.** Node categories come from a *formal spec of English*. Whether
   a combination is *compliant* is a property the type system can decide, not a heuristic. (See
   `02` — this is what Combinatory Categorial Grammar makes mechanical: grammaticality *is*
   type-checking.)
3. **Attribute-rich & relationally annotated.** Every node carries attributes; every edge between
   nodes is named and typed ("lots of metadata about how the nodes are connected").

## 4. The dual ambition

This is deliberately **two things at once**, and the docs keep both in view:

- **(a) The parse layer of AAW.** AAW turns Markdown human-specs into Playwright/MSW tests via
  consumer-authored bindings. Those bindings can only be as good as the tree they interpret. Today
  the tree is too shallow to carry the binding grammar (see `01`). This initiative fixes the
  foundation.
- **(b) A standalone library.** A deep, typed AST of prose is independently valuable: **structural
  analysis of *any* prompt or document — "AST instead of grep."** The same leap the code world
  took from text search (`grep`) to structural search over parse trees
  ([tree-sitter](https://tree-sitter.github.io/tree-sitter/),
  [ast-grep](https://ast-grep.github.io/), [Semgrep](https://semgrep.dev/),
  [CodeQL](https://codeql.github.com/), [Comby](https://comby.dev/)) — applied to natural language.
  You could query, lint, diff, refactor, and reason over prose by its grammar, not its characters.

## 5. Working conventions for this folder

- **Cite the literature.** Whenever a doc invokes an existing concept or abstraction, it links the
  primary source (paper, book, or canonical project). This is a standing rule for every doc added
  here — newcomers should be able to follow every idea back to its origin.
- **Each step is a folder.** Every step of the work gets its own numbered sub-folder (`01-…/`,
  `02-…/`, …) with its own `README.md` and documents, so a step is a self-contained unit. New steps
  slot in as `03-…/`, `04-…/`; we don't rewrite history — we add and supersede explicitly.
- **Reproducible evidence.** Claims about "the current parser does X" ship with a runnable script
  and a checked-in artifact (see `01-current-state/examples/`).
- **Committed & pushed as we go**, so the record is shareable at every step.

## 6. Index

Each step is a self-contained folder with its own `README.md`.

| Path | What it is |
|---|---|
| `README.md` | this charter — request, understanding, ambition, conventions |
| [`01-current-state/`](01-current-state/) | **Step 01** — the measured baseline: what AAW's parser produces today ([`the-gap.md`](01-current-state/the-gap.md)) + reproducible [`examples/`](01-current-state/examples/) |
| [`02-foundations/`](02-foundations/) | **Step 02** — research: where the category system comes from (formal grammars of English), the software that can produce it, the build/bridge mechanisms, and the **precision- and performance-first architecture** (best-of-breed analyzers bridged as data into an owned engine; a cheap deterministic hot path with a cost-gated heavy tier, for batch-analyzing hundreds–thousands of documents). See the [step README](02-foundations/) for its four documents. |

> Open question parked at the top of the backlog (see
> [`02-foundations/formal-english-landscape.md` §G](02-foundations/formal-english-landscape.md)):
> **which formalism's *shape* of tree matches the picture in Fernando's head** — categorial (CCG),
> feature-structure (HPSG/AVM), or dependency (UD) — decided by hand-deriving one sentence three
> ways. That comparison becomes **step `03-…/`**.

## Appendix - Codex grilling comments (2026-06-24)

> [!IMPORTANT]
> Freeze the layer boundary before choosing a formalism. The repo glossary already distinguishes
> `Surface Artifact`, `Semantic Tree`, `Classification Artifact`, the older `Grammar Graph`, and
> `Intent Normalization`. This initiative currently says "parser" and "AST" broadly enough that it
> could accidentally try to replace all of them. The requirement should say whether prose-ast is:
> (1) a successor to `grammar/v0`, (2) an enrichment beside deterministic classification, or (3) the
> future input to normalization visitors.

> [!WARNING]
> "Deep and total" is the soul, but it is not yet an acceptance criterion. Without a bounded target,
> the project can drift into "parse all English." Define the minimum AAW-complete depth first:
> mood, polarity, modality, quantifier/determiner, verb, subject, object/value, preposition, guard,
> reference, source anchor, and typed relation edges. Anything beyond that can be staged.

> [!NOTE]
> The standalone "AST instead of grep" ambition is a separate product promise, not just a better
> parser. It needs a query model, stable node ids, span preservation, diff behavior, and a story for
> ambiguous parses. Keep it in view, but do not let it dominate the AAW acceptance gate.

> [!TIP]
> Step 03 should produce a concrete artifact sketch, not only prose comparison. For the same
> sentence, show the node/edge JSON shape, source spans, diagnostics, and the downstream binding
> questions it can answer. The useful question is not "which theory is elegant?" but "which shape
> lets a normalization visitor explain itself better than today's table?"
