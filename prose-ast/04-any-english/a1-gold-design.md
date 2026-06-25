# A1 gold — design (DRAFT for Fernando's gate)

The precision contract for **A1 (robust hybrid categorization)**: spaCy (UPOS / lemma / morph /
dependency) + benepar (constituency), fused into the v1 hybrid AST. This is the gate that flips
issue **#22** `blocked → ready`. "If the AST is unreliable, the library is garbage" — so the gold is
built to be _correct by authority_, not by tool output.

## 1. Gold philosophy — ground truth, "match-or-flag" _(decision for Fernando)_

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
- Trade-off being decided: this (ground-truth) vs a **snapshot gold** (cheaper, always passable, but a
  weaker contract). **My recommendation: ground-truth + match-or-flag.**

## 2. Coverage — phenomena, ≥2 varied examples each _(decision for Fernando)_

The first slice proves the hybrid AST across the **core of English**, including ungrammatical input
(which A1 must still _categorize_; A2 later _judges_ it). Proposed set — trim/extend:

| # | Phenomenon | UD relations exercised | e.g. |
|---|---|---|---|
| 1 | Declarative SVO | `nsubj`, `obj`, `root` | _The cat sat on the mat._ |
| 2 | Determiner + adjectival modifier | `det`, `amod` | _A small child held the red balloon._ |
| 3 | PP / oblique attachment | `case`, `obl`, `nmod` | _She put the book on the shelf._ |
| 4 | Coordination | `cc`, `conj` | _Tom and Jerry ran and jumped._ |
| 5 | Complement / adverbial clause | `mark`, `ccomp`, `advcl` | _He said that she left._ |
| 6 | Relative clause | `acl:relcl`, `ref` | _The man who called is here._ |
| 7 | Passive | `nsubj:pass`, `aux:pass` | _The window was broken._ |
| 8 | Ungrammatical-but-categorizable | (still gets UPOS/deprel/spans) | _The childs runned._ |

≥2 varied examples per row (the gerund-overfit lesson: never let one example define a construction).
≈16 sentences total for A1.

## 3. Sourcing & citations

Annotations are drawn from / verified against authoritative sources, not hand-guessed:

- **Dependency + UPOS + lemma + morph:** the **UD English-EWT** treebank (gold UD annotation) and the
  **UD v2 guidelines**. — Nivre et al. 2020, _Universal Dependencies v2_ (LREC); Silveira et al. 2014,
  _A Gold Standard Dependency Corpus for English_ (LREC).
- **Constituency (PTB-style):** the **Penn Treebank** bracketing guidelines; benepar's label set. —
  Marcus et al. 1993, _Building a Large Annotated Corpus of English: the Penn Treebank_ (CL); Kitaev &
  Klein 2018, _Constituency Parsing with a Self-Attentive Encoder_ (ACL).
- **Tokenization reconciled** so the dependency and constituency views align on the _same_ tokens
  (the schema's "operating on the same tokens").
- Ungrammatical items aren't in the treebanks — annotated by hand per the UD guidelines, and used to
  assert _categorization survives_ (their grammaticality verdict is A2's concern).

## 4. Encoding — the v1 hybrid envelope

Same envelope as v0 (`kind` · `text` · `span` · `attrs` · `edges` · `diagnostics` · `confidence` ·
`provenance`); the **vocabulary** is the hybrid one. Two views, one tree:

- **Constituency = nesting.** `Document → Sentence → Phrase(attrs.cat ∈ S/NP/VP/PP/…) → … → Token`,
  via `edges: [{ rel: "child", node }]`. Phrases nest to any depth (the "HTML/XML element" capillarity).
- **Dependency = CoNLL-U-style head pointers on the leaves.** Every `Token` carries `attrs.deprel`
  (`nsubj`/`obj`/`obl`/`det`/`case`/`mark`/`conj`/…) and `attrs.head` (the **id** of its head token;
  `root` ⇒ `head: null`). This _is_ the dependency graph, in UD's own native encoding — derivable to a
  typed edge set, but stored as the standard attr pair.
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

## Open decisions (for the gate)

1. **Gold philosophy** — ground-truth + match-or-flag (recommended) vs snapshot gold. (§1)
2. **Coverage** — the 8-phenomenon set above: trim, extend, or reprioritize. (§2)

On your nod I author the full ≈16-sentence gold against these, ratify it, and write the A1 `GO` —
then #22 flips to `ready` for Codex.
