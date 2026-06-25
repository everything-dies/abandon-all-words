# A1 gold — the precision contract

The ratified gold for **A1 (robust hybrid categorization)**. The engine is measured against this; see
[`../a1-gold-design.md`](../a1-gold-design.md) for the philosophy.

**Corpus measurement tiers (950 sentences) — these carry the headline numbers:**

| File | N | What | Source |
|---|---|---|---|
| `a1-hybrid.json` | 800 | Full hybrid envelopes (constituency `Phrase` nesting + UD dependency + morph + exact spans), **genre-balanced 50× across 16 genres** | **GUM** — gold UD dependency + PTB constituency, CC BY (Zeldes 2017) |
| `a1-imperative.json` | 150 | Corpus **imperatives** from GUM's how-to genre (`whow`) — real instructions ("Pay attention to their conversations."), full hybrid UD+PTB. The **volume** measure of imperative parsing. | **GUM whow**, CC BY (Zeldes 2017) |

**Hand-authored smoke tests (NOT corpus measurements — do not quote their percentages):**

| File | N | What | Source |
|---|---|---|---|
| `a1-spec-register.json` | 8 | **Terse UI imperatives** ("Open Reports") — the spec/UI register that has _no annotated corpus_. A labeled smoke test for that shape; the volume imperative measure is `a1-imperative.json`. | hand-authored smoke test |
| `a1-ungrammatical.json` | 6 | **Ungrammatical** items — a categorization-survives smoke test. No annotated ungrammatical corpus exists; the grammaticality measure _at volume_ is A2's CoLA gold. | hand-authored smoke test |

> Corrected 2026-06-25 after audit: the spec-register/ungrammatical tiers (n=8/6) are hand-authored
> anecdotes and must not be cited as result percentages — they're smoke tests. The corpus-grounded
> `a1-imperative.json` (n=150) is the real imperative measurement.

**Validation:** 100% token-span round-trip across all corpus tiers; the genre-stratified sample meets the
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
