# A2 gold — grammaticality verdict (ratified, pending GO)

The precision contract for **A2** — the `compliant / noncompliant / unknown` verdict on a sentence
("understandable, but is it compliant with English?"). The robust parse (A1) still categorizes
everything; A2 adds the ruling.

## Source — CoLA (authoritative, not hand-rolled)

`a2-grammaticality.json` — **1000 sentences, balanced 500 compliant / 500 noncompliant**, sampled
deterministically from **CoLA** (the Corpus of Linguistic Acceptability — Warstadt, Singh & Bowman
2019, CC BY 4.0): ~9.6k sentences drawn from linguistics publications, each labeled **acceptable (1) →
compliant** or **unacceptable (0) → noncompliant** by linguists. This applies the standing rule — use
the authoritative resource, never a hand-maintained list of "bad sentences."

- compliant e.g. _"A description of Aristotle is in the book."_
- noncompliant e.g. _"Agamemnon seemed that left."_

## The verdict + the tool

On `Sentence`: `attrs.grammaticality ∈ {compliant, noncompliant, unknown}`, `provenance:"deep-grammar"`,
plus `diagnostics` (where/why) for noncompliant.

- **Tool (recommended): the ERG** (English Resource Grammar, HPSG) via **ACE** — a native C binary we
  consume over the stdio contract (no Python). Parses cleanly ⇒ compliant; fails ⇒ noncompliant or
  unknown. (Alternative: a CCG type-checker — grammaticality as type-checking.) Tool choice is an
  implementation detail measured against this gold; flagging it for visibility.

## Gate — match-or-flag (right or honest, never confidently wrong)

For each sentence, A2 passes if its verdict **matches CoLA**, **or** is honestly **`unknown`** (the deep
grammar can't decide — coverage limit). A **`noncompliant` asserted on a CoLA-`compliant` sentence,
unflagged, is a confident-wrong → fails.** Report: verdict accuracy vs CoLA + the **`unknown` rate** +
**zero confident-wrong**.

- **Expect a non-trivial `unknown` rate** — the ERG is a precision grammar with real coverage limits, so
  it will honestly decline on some grammatical-but-out-of-coverage sentences. That's the contract: right
  or honest, not silently wrong.

## Status

Ratified by Claude (1000 from CoLA, balanced, deterministic). **Pending Fernando's `GO` on #24** (A2). On
GO, #24 flips `blocked → ready`.

_Citations: CoLA — Warstadt, Singh & Bowman 2019 (TACL); ERG — Flickinger 2000; ACE (Packard); CCG —
Steedman 2000._
