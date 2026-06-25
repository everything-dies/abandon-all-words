# A1 gold — the precision contract

The ratified gold for **A1 (robust hybrid categorization)**. The engine is measured against this; see
[`../a1-gold-design.md`](../a1-gold-design.md) for the philosophy. **814 sentences, three tiers:**

| File | N | What | Source |
|---|---|---|---|
| `a1-hybrid.json` | 800 | Full hybrid envelopes (constituency `Phrase` nesting + UD dependency + morph + exact spans), **genre-balanced 50× across 16 genres** | **GUM** — gold UD dependency + PTB constituency on the same tokens, CC BY (Zeldes 2017) |
| `a1-spec-register.json` | 8 | Hand-authored **imperatives** with the _correct_ VERB-imperative reading — the domain register (specs → Playwright) that general models mis-parse as noun phrases (see #35) | hand-authored ground truth (UD + PTB) |
| `a1-ungrammatical.json` | 6 | Hand-authored **ungrammatical** items (agreement / tense / case / morphology) — assert categorization _survives_; the grammaticality verdict is A2's | hand-authored ground truth (UD) |

**Validation:** 100% token-span round-trip across all 814; the genre-stratified sample meets the
phenomenon floor with room to spare (passive ×107, relative-clause ×128, coordination ×311,
clausal-complement ×223, adverbial-clause ×202, subordinate-`mark` ×298, copula ×250). Built by a
deterministic converter from the gold corpora — no hand-guessed annotations in the volume tier.

## Gate semantics — match-or-flag

For each gold token/phrase, A1 passes if it **matches the gold**, **or** lowers `confidence` (<1) and
emits a `diagnostic` (fail-loud). A silent wrong label fails. Score = accuracy + "every miss flagged"
(no confident-but-wrong).

## Caveat for the engine

The gold carries the treebank's / hand-authored **tokenization** and **gold** UD+PTB labels. spaCy has
its _own_ tokenization and is a _model_ (predictions, not gold) — so the A1 comparison must (1) align
tokenizations and (2) apply match-or-flag (model ≠ gold ⇒ flag, never silent-wrong). The spec-register
tier is the sharpest case: spaCy reads "Open Reports." as a noun phrase; the gold says imperative — the
engine must flag the disagreement, not emit the wrong NP.

## Status

Ratified by Claude. **Pending Fernando's `GO` on #22** (A1 fusion). On GO: #22 flips `blocked → ready`.

_Citations: Universal Dependencies v2 (Nivre et al. 2020); GUM (Zeldes 2017); Penn Treebank (Marcus et
al. 1993); benepar (Kitaev & Klein 2018)._
