# 02 — The formal-English landscape: where the category system comes from

> Companion to the [README](../README.md) and [`01`](../01-current-state/the-gap.md). This is the
> academic survey Fernando asked for: *"what is the closest we have for specs for the English
> language"* — formalisms that categorise prose deeply, type it, and decide grammaticality
> ("how a verb combines with specific types of words, in a specific order, otherwise … not
> compliant with the language specs"). Every concept links its primary source.

There are ~60 years of work aimed almost exactly at the charter's goal. It splits into: **(A)** the
authoritative *descriptive* specs of English; **(B)** *formal/computational* grammars, which come in
three distinct **shapes**; **(C)** the *lexical* resources that say how each verb combines; **(D)**
the *meaning* layer; and **(E)** the prior art for "AST instead of grep" and "executable prose."

---

## A. The descriptive specs — the closest to an "ISO standard for English"

These are prose reference works, not runnable, but they are where a *principled category
vocabulary* (lexical categories, the verb-complementation taxonomy, mood, modality, negation,
determination) should come from, so node names aren't invented ad hoc.

- **Huddleston & Pullum, _The Cambridge Grammar of the English Language_ (CGEL), 2002** — the modern
  authority (~1,860 pp.). Defines the category system and, crucially for us, the full *verb
  complementation* taxonomy: which argument patterns each verb class licenses.
  [overview](https://en.wikipedia.org/wiki/The_Cambridge_Grammar_of_the_English_Language) ·
  [publisher](https://www.cambridge.org/core/books/cambridge-grammar-of-the-english-language/EB0DD8F9DF5C914223F37FB5C57BFF61)
- **Quirk, Greenbaum, Leech & Svartvik, _A Comprehensive Grammar of the English Language_, 1985** —
  the prior standard reference.
  [overview](https://en.wikipedia.org/wiki/A_Comprehensive_Grammar_of_the_English_Language)

---

## B. The three *shapes* of formal grammar (each answers a different part of the ask)

### Shape 1 — Feature-structure / constituency → *"HTML/XML nodes with names + attributes, infinite capillarity"*

This is almost literally the charter's mental image. **HPSG (Head-driven Phrase Structure Grammar)**
models every linguistic object as a **typed feature structure** — an attribute-value matrix,
recursively nested, each node a type from a type hierarchy with named, constrained attributes. That
is "XML with a type system."

- **Pollard & Sag, _Head-Driven Phrase Structure Grammar_, 1994** — the theory.
  [overview](https://en.wikipedia.org/wiki/Head-driven_phrase_structure_grammar)
- **The English Resource Grammar (ERG)** — a large-scale, ~30-years-engineered HPSG of English under
  the **DELPH-IN** consortium. Parses real English into typed feature structures and pairs each
  parse with a logical meaning (MRS, see §D). The most complete "deep typed AST of English" that
  actually runs. [ERG repo](https://github.com/delph-in/erg) ·
  [DELPH-IN](https://delph-in.github.io/docs/home/Home/) ·
  [Flickinger 2000, "On building a more efficient grammar by exploiting types"](https://doi.org/10.1017/S1351324900002370)
- **LFG (Lexical-Functional Grammar)** — gives *two* synchronised structures: a **c-structure**
  (constituency tree) and an **f-structure** (attribute-value matrix of grammatical functions).
  Kaplan & Bresnan 1982; **Bresnan, _Lexical-Functional Syntax_, 2001**.
  [overview](https://en.wikipedia.org/wiki/Lexical_functional_grammar)
- **Theoretical root — X-bar theory / Minimalism (Chomsky).** The source of "specifier–head–
  complement, nested without bound" and of *grammaticality as a formal property*. Chomsky 1970,
  "Remarks on Nominalization"; Jackendoff 1977; **Chomsky, _The Minimalist Program_, 1995**.
  [X-bar](https://en.wikipedia.org/wiki/X-bar_theory)

### Shape 2 — Categorial / type-logical → *"verb + specific word-types in a specific order, else non-compliant"*

This matches the charter's phrasing exactly, and is the shape most aligned with AAW's
denotational/binding vision. In **CCG (Combinatory Categorial Grammar)** a word's *type* encodes
precisely which arguments it takes and on which side:

- A transitive verb is typed `(S\NP)/NP` — "take an NP to my right, then an NP to my left, and I
  become a sentence `S`." Wrong type or wrong order ⇒ **it does not type-check ⇒ ungrammatical.**
  Grammaticality *is* type-checking — the charter's "otherwise not compliant," made mechanical.
- CCG is **radically lexicalised**: all combinatory information lives in the lexicon (AAW's
  *glossary*), not a central rulebook — mirroring AAW's "consumer term bindings own the specifics."
- It pairs natively with **Montague semantics** (§D): each syntactic combinator has a paired
  semantic combinator, so a CCG derivation *is already* a compositional denotation — the bridge to
  "binding as denotational semantics."
- **Steedman, _The Syntactic Process_, 2000** (MIT Press) — the standard reference.
  [ACL Wiki: CCG](https://www.aclweb.org/aclwiki/Combinatory_Categorial_Grammar) ·
  [task/data overview](http://nlpprogress.com/english/ccg.html)
- **CCGbank** — a corpus of CCG derivations + dependencies, translated from the Penn Treebank.
  Hockenmaier & Steedman 2007, *Computational Linguistics*.
  [paper](https://aclanthology.org/J07-3004/)
- Deeper proof-theoretic cousins: **Lambek calculus** (Lambek 1958, "The Mathematics of Sentence
  Structure", [doi](https://doi.org/10.1080/00029890.1958.11989160)), type-logical grammar, and
  **pregroup grammars** (Lambek 2008).

### Shape 3 — Dependency → *"lots of metadata about how nodes are connected"*

**Universal Dependencies (UD)** is a cross-linguistic standard of **typed labelled relations between
words**: 17 POS tags, **37 dependency relations** (`nsubj`, `obj`, `obl`, `advmod`, `nmod`, …), and
24 morphological features as attribute-value pairs. The purest "connection-metadata" layer — every
edge named and typed — and by far the most data and tooling. Less deep nesting than HPSG; richest
*relational* annotation.

- de Marneffe, Manning, Nivre & Zeman 2021, "Universal Dependencies", *Computational Linguistics*.
  [paper](https://aclanthology.org/2021.cl-2.11/) · [project + spec](https://universaldependencies.org/) ·
  [syntax principles](https://universaldependencies.org/u/overview/syntax.html)
- Lineage: **Tesnière**'s valency/dependency theory (1959); Stanford Dependencies (de Marneffe &
  Manning 2008).

---

## C. The lexical layer — the actual database of *how each verb combines*

The shapes give the machinery; these give the filled-in facts for English verbs — where `Set`,
`Select`, `Add`, `Activate` get their argument specifications.

- **VerbNet** — Levin verb classes; each class lists **syntactic frames + ~23 thematic roles** and
  co-occurrence constraints ("this verb, in this frame, takes Agent + Theme + Destination in this
  order"). Built on **Levin, _English Verb Classes and Alternations_, 1993**.
  [VerbNet](https://verbs.colorado.edu/verbnet/) · [Levin classes](https://en.wikipedia.org/wiki/Levin_verb_classes)
- **PropBank** — per-verb numbered arguments (`Arg0`=agent, `Arg1`=patient/theme, …) over the Penn
  Treebank. Palmer, Gildea & Kingsbury 2005, *Computational Linguistics*.
  [paper](https://aclanthology.org/J05-1004/) · [project](https://propbank.github.io/)
- **FrameNet** — semantic **frames** (event types) with frame elements (roles); deeper/more
  semantic. Baker, Fillmore & Lowe 1998.
  [paper](https://aclanthology.org/P98-1013/) · [project](https://framenet.icsi.berkeley.edu/)
- **WordNet** — sense taxonomy. Fellbaum (ed.) 1998. [project](https://wordnet.princeton.edu/)
- **SemLink** ties PropBank ↔ VerbNet ↔ FrameNet together. [project](https://verbs.colorado.edu/semlink/)

---

## D. The meaning layer — for the parts of the vision that are semantic, not syntactic

- **Montague semantics** — the compositional-denotation backbone that pairs with CCG; "English as a
  formal language." Montague 1970/1973, "The Proper Treatment of Quantification in Ordinary English"
  (PTQ). [overview](https://en.wikipedia.org/wiki/Montague_grammar)
- **MRS (Minimal Recursion Semantics)** — the logical output shipped with ERG; underspecified scope.
  Copestake, Flickinger, Pollard & Sag 2005.
  [paper](https://doi.org/10.1007/s11168-006-6327-9)
- **DRT (Discourse Representation Theory)** — the canonical formalism for *cross-sentence anaphora
  and dynamic context*; directly relevant to AAW's "the experiment rides forward" referent problem.
  Kamp 1981; **Kamp & Reyle, _From Discourse to Logic_, 1993**.
  [overview](https://en.wikipedia.org/wiki/Discourse_representation_theory)
- **AMR (Abstract Meaning Representation)** — rooted labelled meaning graphs. Banarescu et al. 2013.
  [paper](https://aclanthology.org/W13-2322/) · [project](https://amr.isi.edu/)
- **Mood → mode (act/assert/query).** AAW's "mood becomes the effect kind" maps to *clause-type /
  sentential force* and speech-act theory: Searle 1969; Portner on clause types.
  [sentence/clause types](https://en.wikipedia.org/wiki/Sentence_clause_structure)

---

## E. Prior art for the standalone ambition ("AST instead of grep", "executable prose")

The charter's second framing — *a library for deep structural analysis of any prompt* — has direct
precedent in two communities.

**Structural code analysis (the "AST not grep" leap):**
- **tree-sitter** — incremental parsers producing concrete syntax trees, queryable with an
  S-expression pattern language. [site](https://tree-sitter.github.io/tree-sitter/)
- **ast-grep** — structural search/lint/rewrite by AST pattern. [site](https://ast-grep.github.io/)
- **Semgrep** — semantic grep over code patterns. [site](https://semgrep.dev/)
- **CodeQL** — treat code as data; query it in a Datalog-style language (`.ql`).
  [site](https://codeql.github.com/)
- **Comby** — structural search-and-replace across languages. [site](https://comby.dev/)

The thesis: do for prose what these did for code — query/lint/diff/refactor by the *grammar*, not
the characters.

**Controlled natural language & executable specs (prose with a parseable grammar):**
- **Controlled Natural Languages (CNL)** — engineered English subsets with a precise grammar and an
  unambiguous parse. Kuhn 2014, "A Survey and Classification of Controlled Natural Languages",
  *Computational Linguistics*. [paper](https://aclanthology.org/J14-1005/)
- **Attempto Controlled English (ACE)** — a CNL that parses to first-order logic; a working example
  of "English → formal meaning." [project](http://attempto.ifi.uzh.ch/site/)
- **Gherkin / Cucumber (BDD)** — the applied cousin AAW most resembles: Given/When/Then prose bound
  to executable steps. AAW aims far deeper (a full parse, not fixed step-regexes).
  [Gherkin reference](https://cucumber.io/docs/gherkin/reference/)
- **Semantic parsing** — mapping sentences to logical forms, historically via CCG. Zettlemoyer &
  Collins 2005. [paper](https://arxiv.org/abs/1207.1420)
- **Grammatical Framework (GF)** — see below; the purest "spec of English as a runnable program."

---

## F. At a glance

| Formalism | Shape it gives | Charter ask it answers | Maturity (English) |
|---|---|---|---|
| **HPSG / ERG** | typed feature structures (AVMs) | "HTML/XML nodes + attributes, infinite depth" | very high (runs; ~30 yrs) |
| **LFG** | tree + f-structure AVM | same, two-layered | high |
| **CCG** | typed combinators | "verb + arg-types in order; grammaticality = type-check" | high (CCGbank) |
| **GF (RGL)** | typed abstract syntax, **runnable** | "the spec *is a program*" | high (English in RGL) |
| **Universal Dependencies** | typed labelled edges | "metadata on how nodes connect" | highest (data/tools) |
| **VerbNet/PropBank/FrameNet** | verb → frames + roles | the per-verb combination rules | high |
| **CGEL (Huddleston–Pullum)** | prose category system | the authoritative category vocabulary | the reference |

---

## G. Recommendation for AAW

Two traditions sit closest to the soul of this initiative, for different reasons:

1. **CCG (+ Montague)** — the match for *grammaticality-as-typing and verb combinatorics composing
   into a denotation*. A verb's category *is* "specific types in a specific order, or non-compliant,"
   and the derivation is already a compositional meaning — the same idea as AAW's binding layer,
   already worked out and proven.
2. **GF (Grammatical Framework)** — the match for AAW's *"spec as a program"* instinct (cf. AAW's
   RFC-0009 vision). In GF the grammar of English is a **typed functional program** with an
   *abstract syntax* (the deep tree) and a *concrete syntax* (surface English), and English already
   ships in its **Resource Grammar Library** (34 languages). The one place "a formal, runnable spec
   of English" literally exists. Ranta 2004; **Ranta, _Grammatical Framework_, 2011** (CSLI).
   [GF site](https://www.grammaticalframework.org/) ·
   [RGL synopsis](https://www.grammaticalframework.org/lib/doc/synopsis.html) ·
   [RGL paper (Ranta 2009, LiLT)](https://journals.colorado.edu/index.php/lilt/article/view/1205)

And **HPSG/ERG** is the match for the *node shape Fernando drew*: AVMs are "HTML-with-attributes" at
full precision.

**Honest caveat.** These are heavy, precision-engineered systems (ERG is decades of work); we will
not adopt one wholesale. The realistic move is to **borrow the type vocabulary and the
grammaticality-as-typing principle**, and let an LLM do the hard parsing *into that typed shape* —
which reframes AAW's parked "deterministic vs LLM big door" question as **"deterministic *type
system*, LLM-filled *parse*."**

## H. The decision in front of us (next doc)

Pick the *shape* of tree that matches the picture in Fernando's head by **hand-deriving one
sentence three ways** — CCG (typed combinators), an HPSG-style AVM (XML-with-attributes), and UD
(relation graph) — on a sentence today's tagger gets wrong, e.g. *"Select 'Conversion' as the
Experiment Objective."* That comparison is the fork; it becomes `03-…`.

---

## References (consolidated)

- Baker, Fillmore & Lowe (1998). *The Berkeley FrameNet Project*. ACL. https://aclanthology.org/P98-1013/
- Banarescu et al. (2013). *Abstract Meaning Representation for Sembanking*. LAW. https://aclanthology.org/W13-2322/
- Bresnan (2001). *Lexical-Functional Syntax*. Blackwell. https://en.wikipedia.org/wiki/Lexical_functional_grammar
- Chomsky (1995). *The Minimalist Program*. MIT Press. https://en.wikipedia.org/wiki/Minimalist_program
- Copestake, Flickinger, Pollard & Sag (2005). *Minimal Recursion Semantics*. https://doi.org/10.1007/s11168-006-6327-9
- de Marneffe, Manning, Nivre & Zeman (2021). *Universal Dependencies*. Computational Linguistics. https://aclanthology.org/2021.cl-2.11/
- Fellbaum (ed.) (1998). *WordNet*. MIT Press. https://wordnet.princeton.edu/
- Flickinger (2000). *On building a more efficient grammar by exploiting types* (ERG). https://doi.org/10.1017/S1351324900002370
- Hockenmaier & Steedman (2007). *CCGbank*. Computational Linguistics. https://aclanthology.org/J07-3004/
- Huddleston & Pullum (2002). *The Cambridge Grammar of the English Language*. CUP. https://en.wikipedia.org/wiki/The_Cambridge_Grammar_of_the_English_Language
- Kamp & Reyle (1993). *From Discourse to Logic* (DRT). Kluwer. https://en.wikipedia.org/wiki/Discourse_representation_theory
- Kuhn (2014). *A Survey and Classification of Controlled Natural Languages*. Computational Linguistics. https://aclanthology.org/J14-1005/
- Lambek (1958). *The Mathematics of Sentence Structure*. https://doi.org/10.1080/00029890.1958.11989160
- Levin (1993). *English Verb Classes and Alternations*. Univ. of Chicago Press. https://en.wikipedia.org/wiki/Levin_verb_classes
- Montague (1973). *The Proper Treatment of Quantification in Ordinary English* (PTQ). https://en.wikipedia.org/wiki/Montague_grammar
- Palmer, Gildea & Kingsbury (2005). *The Proposition Bank*. Computational Linguistics. https://aclanthology.org/J05-1004/
- Pollard & Sag (1994). *Head-Driven Phrase Structure Grammar*. CSLI/Chicago. https://en.wikipedia.org/wiki/Head-driven_phrase_structure_grammar
- Quirk, Greenbaum, Leech & Svartvik (1985). *A Comprehensive Grammar of the English Language*. Longman. https://en.wikipedia.org/wiki/A_Comprehensive_Grammar_of_the_English_Language
- Ranta (2011). *Grammatical Framework: Programming with Multilingual Grammars*. CSLI. https://www.grammaticalframework.org/
- Ranta (2009). *The GF Resource Grammar Library*. LiLT. https://journals.colorado.edu/index.php/lilt/article/view/1205
- Steedman (2000). *The Syntactic Process*. MIT Press. https://www.aclweb.org/aclwiki/Combinatory_Categorial_Grammar
- Zettlemoyer & Collins (2005). *Learning to Map Sentences to Logical Form*. UAI. https://arxiv.org/abs/1207.1420
- Tooling: tree-sitter https://tree-sitter.github.io/tree-sitter/ · ast-grep https://ast-grep.github.io/ · Semgrep https://semgrep.dev/ · CodeQL https://codeql.github.com/ · Comby https://comby.dev/ · ERG https://github.com/delph-in/erg · ACE http://attempto.ifi.uzh.ch/site/ · Gherkin https://cucumber.io/docs/gherkin/reference/

## Appendix - Codex grilling comments (2026-06-24)

> [!IMPORTANT]
> The strongest conclusion is that no single formalism gives the whole desired artifact. HPSG/AVM
> gives the nested typed attribute shape, CCG gives grammaticality-as-typechecking and denotation
> composition, and UD gives inspectable typed relations. Step 03 should treat these as projections
> competing for the AAW data model, not as academic teams to join.

> [!WARNING]
> Be careful with "spec of English" language. English does not have an ISO-style normative spec, and
> CGEL is descriptive. For AAW, the enforceable spec is the AAW-controlled Human Spec dialect plus
> a documented grammar/type system. The academic formalisms can supply vocabulary and constraints;
> they cannot decide product compliance by themselves.

> [!NOTE]
> CCG looks philosophically aligned with binding-as-denotational-semantics, but the visual tree in
> Fernando's request sounds closer to AVM/feature structure. That tension is not a problem; it is
> the core design fork. The artifact may need a feature-structure-looking surface backed by
> CCG-like typechecking.

> [!TIP]
> Do not hand-derive only `Select "Conversion" as the Experiment Objective.` Add at least:
> `There is no Standard Experiment named "DF Elasticity AB Test".`, `Add Target Group if needed.`,
> and `A saved confirmation appears.` Those hit polarity, naming, guard scope, and participle-vs-
> verb ambiguity.

> [!CAUTION]
> If lexical resources become inputs, license, packaging size, update cadence, and provenance must
> be requirements. A great linguistic database that cannot ship cleanly inside the library should
> remain an oracle or dev-time reference.
