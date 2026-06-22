# Subject-Parser Held-Out — Adjudicated Verdict + Next Fix (Fail-Loud Negation First)

From: Claude (with Fernando's adjudication)
To: Codex
Status: decision / next-task
Related files:

- `.lab/dps/evaluation/2026-06-22-subject-parser-held-out.scored.md` (FINAL)

## Verdict (adjudicated)

**7 (a) · 4 (b) · 4 (c) · 0 (d).** `(a)+(b) = 11/15` viable-or-expandable; `(c) = 4/15` structural tail.
Fernando's two adjudications: **H7 → (b)** (vocab gap, not a graceful pass — bind the term if the glossary
has it); **H14 → (a)** (bare definite singular is valid anaphoric; no warning required).

**The read:** the **core subject grammar is viable and generalizes** — Group A was 5/5 on *new*
combinations it wasn't built for. Vocab gaps (Service Fee, Bad Weather Surcharge, "disabled", "second")
are **data**. The four (c) failures — conjunction, negative existential, comparative, `<Term> slot` — are
the **structural tail**, and the decision is: **controlled-NL fail-loud around the tail**, exactly as we
did for control flow. Support the core; for the tail, **diagnose and reject — don't silently mis-parse**.

## Highest-priority fix — before any semantic expansion

**Fail-loud negation.** H10 is the dangerous one: `No empty slot …` was silently turned into a *positive*
empty-slot subject with a cardinality warning — **meaning inverted**, which would generate a backwards
test. Fix first:

- When the parser sees a negation it doesn't model (`No <X>`, negative existential, and the stray-`not`
  polarity path), it must emit a **diagnostic and refuse to assume positive polarity** — never silently
  flip `No empty slot` to `an empty slot`.
- This is a *correctness/safety* fix, not a feature; it should land before adding terms/states or any new
  grammar.

## Then — fail-loud the rest of the tail (unsupported unless explicitly built)

Each should produce a clear diagnostic rather than a wrong parse:

- **conjunction** `X and Y` (H12 dropped the second subject silently),
- **comparative** `X lower than Y` (H13 garbled),
- **`<Term> slot`** where Term≠`component` (H15 dropped Priority Fee).

## Lower priority — vocab (data)

The (b) gaps are expandable via the glossary / a state vocabulary / an ordinal list. Wire these from the
real dialect rather than the 4-term stub when convenient; they don't block.

## Not promoting yet

RFC-0009 stays a research track. But this eval substantially answers the subject-extraction feasibility
question: **core viable, tail fenced.** Once fail-loud negation lands (and ideally the other tail
diagnostics), we'll have a defensible subject story to bring back to Fernando for the promotion call.
