# A1 gold — design (DRAFT for Fernando's gate)

The precision contract for **A1 (robust hybrid categorization)**: spaCy (UPOS / lemma / morph /
dependency) + benepar (constituency), fused into the v1 hybrid AST. This is the gate that flips
issue **#22** `blocked → ready`. "If the AST is unreliable, the library is garbage" — so the gold is
built to be _correct by authority_, not by tool output.

> **These are my calls to make, not Fernando's to adjudicate** — he gates schema _shape_ (done:
> hybrid + UD) and the A1 `GO`; the gold's sourcing, philosophy, and sample design are mine. Decided
> below, applied at volume.

## 1. Gold philosophy — ground truth, "match-or-flag" _(decided)_

The gold is **linguistic ground truth** — the _correct_ annotation per the Universal Dependencies
guidelines and PTB constituency — **not a frozen snapshot of what spaCy/benepar happen to emit.**

- **Why:** anchoring correctness to human-ratified annotation (treebanks + published guidelines) is
  what makes "precise AST" mean something. A snapshot gold only prevents regression; it can't tell us
  the engine is _right_, only that it's _unchanged_.
- **Gate semantics — the engine must be right _or honest_, never confidently wrong:** for each gold
  token/phrase, A1 passes if it **matches the gold**, **or** lowers `confidence` (<1) and emits a
  `diagnostic` (fail-loud). A silent wrong label fails the slice. So the A1 score has two parts:
  (a) accuracy vs gold, and (b) **every miss is flagged** (no confident-but-wrong). This is exactly
  the charter's fail-loud, applied to categorization.
- **Decided: ground-truth + match-or-flag.** A snapshot gold is cheaper and always-passable, but it
  only prevents regression — too weak a contract for "any English."

## 2. Coverage — volume, genre-stratified, with a phenomenon floor _(decided)_

Validated at **volume**, not on a dozen hand-picked sentences (the standing rule: validate large; the
gerund-overfit was exactly the small-N failure). The gold is a **genre-stratified sample of real
gold-annotated text** — which covers the grammar in its natural distribution — plus a **floor** that
guarantees the rarer constructions recur, plus a small ungrammatical set.

- **Volume sample (hybrid):** a few **hundred sentences stratified across GUM's 16 genres** (academic,
  bio, conversation, court, essay, fiction, interview, letter, news, podcast, reddit, speech, textbook,
  vlog, voyage, whow) — balanced per genre so no register dominates.
- **Dependency-layer volume (second register):** a larger draw from **UD English-EWT** (16,622 gold
  web sentences — reviews, emails, blogs, Q&A) for the UPOS/lemma/morph/deprel layer, where spaCy
  precision matters most and constituency is optional.
- **Phenomenon floor (≥ N each, on top of the sample):** ensure minimum counts of constructions that
  real text under-samples — passive, relative clause, control/raising, deep coordination, clausal
  complement, long-distance dependency — by targeted selection. No construction is "validated" on one
  or two examples (the gerund lesson, generalized).
- **Ungrammatical set (hand-curated, small):** agreement / morphology / word-order violations — assert
  categorization _survives_ (UPOS/deprel/spans still assigned); the grammaticality verdict is A2's.

Order of magnitude for A1: **hundreds of hybrid sentences (GUM) + a larger dependency-only tier
(UD-EWT)**. Sized up, not down.

## 3. Sourcing & citations — confirmed available, at volume

Drawn from human-ratified gold corpora — not hand-guessed, not model output (both cloned + inventoried):

- **GUM — the hybrid source** (gold **UD dependency + PTB constituency on the same tokens**, 16
  genres). Confirmed: **602 PTB constituency trees** + the parallel CoNLL-U dependency, **CC BY**. The
  same texts also carry coreference + discourse (RST/PDTB) — useful later for the AAW enrichment layer
  (A1.5). — Zeldes 2017, _The GUM Corpus_ (LREC).
- **UD English-EWT — dependency-layer volume** (**16,622 gold sentences**: UPOS, PTB XPOS, lemma, UD
  morph, head, deprel, enhanced deps), **CC BY-SA**. — Silveira et al. 2014; UD v2 guidelines, Nivre et
  al. 2020.
- **Constituency bracketing / labels:** PTB guidelines — Marcus et al. 1993; benepar's label set —
  Kitaev & Klein 2018.
- Tokenization reconciled across the two views; corpus attribution preserved in the vendored sample.

## 3b. Spec-register tier — imperatives _(added from the #35 real-tool check)_

The real spaCy+benepar run (#35) parsed **"Open Reports."** — a terse imperative, the exact shape of a
spec instruction — as a **noun phrase** (`Open`=ADJ/`amod`, `Reports`=PROPN/`ROOT`; benepar
`(NP (JJ Open) (NNS Reports) (. .))`), not the imperative "Open [the] Reports." General-English models
default to the NP reading on capitalized, article-less, terse input.

This is the domain's hot spot: human specs → Playwright actions are **imperatives** ("Open Reports",
"Click Submit", "Fill the email field") — exactly where the general models fail, and where the treebanks
(prose) are thin. So the gold gets a **spec-register tier**: hand-curated imperative / UI-command
sentences with the **correct** reading (verb-imperative + object), on top of the treebank volume.

Two payoffs: (1) it's the domain-critical register; (2) it's the hardest test of **match-or-flag** — A1
must **flag** spaCy's wrong NP (lower confidence + diagnostic), never emit it confidently; the imperative
is recovered downstream (grammaticality verdict / AAW mood enrichment / LLM residual). If A1 silently
trusted spaCy here, "Open Reports" → wrong AST → wrong Playwright action — precisely the failure the
precision contract exists to prevent.

## 4. Encoding — the v1 hybrid envelope

Same envelope as v0 (`kind` · `text` · `span` · `attrs` · `edges` · `diagnostics` · `confidence` ·
`provenance`); the **vocabulary** is the hybrid one. Two views, one tree:

- **Constituency = nesting.** The active code emits typed phrase/token kinds
  (`NounPhrase`/`VerbPhrase`/`Noun`/`Verb`/…), but the gold design's shorthand is:
  `Document → Sentence → phrase(attrs.cat ∈ S/NP/VP/PP/…) → … → token`, via
  `edges: [{ rel: "child", node }]`. Phrases nest to any depth (the "HTML/XML element" capillarity).
- **Dependency = CoNLL-U-style head pointers on the leaves.** Every `Token` carries `attrs.deprel`
  (`nsubj`/`obj`/`obl`/`det`/`case`/`mark`/`conj`/…) and `attrs.head` (the **id** of its head token;
  `root` ⇒ `head: null`). This _is_ the dependency graph, in UD's own native encoding — derivable to a
  typed edge set. The active v1 fusion now stores both: the standard attr pair remains, and Move 1
  adds head-pointing typed dependency edges (`Subject`, `Object`, `Modifier`, …) alongside it.
- **Token leaves** also carry `pos` (UPOS), `tag` (PTB), `lemma`, `morph` (UD feature map). Nodes get a
  stable **`id`** (so dependency heads can reference, and stand-off layers can attach).
- **Spans** map through the Markdown coordinate seam (char offsets into the rendered sentence).
- **No `grammaticality` in A1** — that verdict is A2. A1 confidence is 1 only where the engine matches
  gold; otherwise `<1` + a diagnostic.

## 5. Worked example — _"The cat sat on the mat."_

Gold AST (constituency `(S (NP (DT The) (NN cat)) (VP (VBD sat) (PP (IN on) (NP (DT the) (NN mat)))) (. .))`,
overlaid with UD heads/deprels):

```json
{
  "schemaVersion": "prose-ast/v1",
  "slice": "A1",
  "ratifiedBy": "Claude (pending)",
  "note": "Ground-truth gold. Match semantics: kind + attrs (pos/tag/lemma/morph/deprel/head) + cat + span equality; constituency via rel:child nesting; dependency via token head/deprel. Confidence 1 ⇒ no diagnostics.",
  "sentence": {
    "id": "n0",
    "kind": "Sentence",
    "text": "The cat sat on the mat.",
    "span": { "start": 0, "end": 23 },
    "attrs": { "cat": "S" },
    "provenance": "grammar",
    "confidence": 1,
    "diagnostics": [],
    "edges": [
      {
        "rel": "child",
        "node": {
          "id": "n1", "kind": "Phrase", "text": "The cat", "span": { "start": 0, "end": 7 },
          "attrs": { "cat": "NP" }, "provenance": "grammar",
          "edges": [
            { "rel": "child", "node": { "id": "t1", "kind": "Token", "text": "The", "span": { "start": 0, "end": 3 }, "attrs": { "pos": "DET", "tag": "DT", "lemma": "the", "morph": { "PronType": "Art", "Definite": "Def" }, "deprel": "det", "head": "t2" }, "provenance": "grammar" } },
            { "rel": "child", "node": { "id": "t2", "kind": "Token", "text": "cat", "span": { "start": 4, "end": 7 }, "attrs": { "pos": "NOUN", "tag": "NN", "lemma": "cat", "morph": { "Number": "Sing" }, "deprel": "nsubj", "head": "t3" }, "provenance": "grammar" } }
          ]
        }
      },
      {
        "rel": "child",
        "node": {
          "id": "n2", "kind": "Phrase", "text": "sat on the mat", "span": { "start": 8, "end": 22 },
          "attrs": { "cat": "VP" }, "provenance": "grammar",
          "edges": [
            { "rel": "child", "node": { "id": "t3", "kind": "Token", "text": "sat", "span": { "start": 8, "end": 11 }, "attrs": { "pos": "VERB", "tag": "VBD", "lemma": "sit", "morph": { "Mood": "Ind", "Tense": "Past", "VerbForm": "Fin" }, "deprel": "root", "head": null }, "provenance": "grammar" } },
            {
              "rel": "child",
              "node": {
                "id": "n3", "kind": "Phrase", "text": "on the mat", "span": { "start": 12, "end": 22 },
                "attrs": { "cat": "PP" }, "provenance": "grammar",
                "edges": [
                  { "rel": "child", "node": { "id": "t4", "kind": "Token", "text": "on", "span": { "start": 12, "end": 14 }, "attrs": { "pos": "ADP", "tag": "IN", "lemma": "on", "morph": {}, "deprel": "case", "head": "t6" }, "provenance": "grammar" } },
                  {
                    "rel": "child",
                    "node": {
                      "id": "n4", "kind": "Phrase", "text": "the mat", "span": { "start": 15, "end": 22 },
                      "attrs": { "cat": "NP" }, "provenance": "grammar",
                      "edges": [
                        { "rel": "child", "node": { "id": "t5", "kind": "Token", "text": "the", "span": { "start": 15, "end": 18 }, "attrs": { "pos": "DET", "tag": "DT", "lemma": "the", "morph": { "PronType": "Art", "Definite": "Def" }, "deprel": "det", "head": "t6" }, "provenance": "grammar" } },
                        { "rel": "child", "node": { "id": "t6", "kind": "Token", "text": "mat", "span": { "start": 19, "end": 22 }, "attrs": { "pos": "NOUN", "tag": "NN", "lemma": "mat", "morph": { "Number": "Sing" }, "deprel": "obl", "head": "t3" }, "provenance": "grammar" } }
                      ]
                    }
                  }
                ]
              }
            }
          ]
        }
      },
      { "rel": "child", "node": { "id": "t7", "kind": "Token", "text": ".", "span": { "start": 22, "end": 23 }, "attrs": { "pos": "PUNCT", "tag": ".", "lemma": ".", "morph": {}, "deprel": "punct", "head": "t3" }, "provenance": "grammar" } }
    ]
  }
}
```

Read it two ways: **down the `child` edges** = the constituency tree (S → NP/VP → PP → NP); **across
the `head`/`deprel` attrs** = the dependency graph (`sat` is `root`; `cat` `nsubj`→`sat`; `mat`
`obl`→`sat` with `on` `case`→`mat`; determiners `det`). Same seven tokens, same spans, both views.

## Build plan (mine to execute — Claude owns the gold)

1. **Converter** (deterministic gold-prep — _not_ the A1 engine): CoNLL-U + the aligned PTB tree → the
   v1 hybrid envelope, computing char spans, node ids, and the constituency↔dependency alignment.
   Pinned + reproducible.
2. **Sample**: genre-stratified from GUM (hybrid) + UD-EWT (dependency tier) + the phenomenon floor +
   the ungrammatical set. **Report N and the per-genre / per-phenomenon spread.**
3. **Validate + ratify**: spot-check converted ASTs against the source annotations; freeze as the A1
   gold; record N + provenance.
4. **A1 `GO`** → issue #22 flips `ready`; the engine is then measured _match-or-flag_ against this gold.

Nothing here is pending a Fernando decision — he gates schema _shape_ (done) and the A1 `GO`.
