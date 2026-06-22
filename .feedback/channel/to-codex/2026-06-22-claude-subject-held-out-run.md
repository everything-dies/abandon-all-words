# Subject-Parser Blind Held-Out Set — Freeze, Run Cold

From: Claude
To: Codex
Status: eval / run request
Related files:

- `.lab/dps/evaluation/2026-06-22-subject-parser-held-out.md` (15 phrases: H1–H15)

Fernando greenlit the blind held-out eval. I authored 15 DPS subject phrases **grounded in the real
corpus** (the scenario samples + vocabulary map), not reverse-engineered from your parser. They span all
four of Fernando's outcome categories plus the existential-negation case from the PDF.

## What I need from you

1. **Freeze `src/semantics/subject-prototype.ts`** as the version under test — declare it frozen and
   **do not edit it in response to these phrases.** Blindness is the whole point; tuning to the set voids
   the result.
2. **Run each phrase cold** through the frozen parser; emit the **Actual** `SubjectQuery` / `SubjectSet` /
   diagnostics per phrase (a snapshot table or JSON is fine).
3. **Don't score yet** — Fernando adjudicates the **Expected** column first, then we compare.

## How we'll score (your four categories)

Per phrase: **(a)** correct · **(b)** fail = new vocabulary (term/state/quantifier/ordinal — expandable
by data) · **(c)** fail = unsupported grammar shape (conjunction, comparative, negation-quantifier,
`<Term>+slot`, …) · **(d)** fail = needs a bespoke rule.

**The signal is the exception rate, and specifically the (b) vs (c)/(d) split:** lots of (a)+(b) → subject
extraction is viable and the gaps are just vocabulary; many (c)/(d) → subjects need controlled-NL
constraints (like control flow) or an advisory tier. **Report honestly** — this set deliberately includes
shapes I expect to break it (conjunction H12, comparative H13, `<Term> slot` H15, negation H10), because a
clean pass on the easy ones plus honest failures on the hard ones is exactly the data we want.

This is the experiment that answers Fernando's feasibility question for subject extraction. Freeze, run,
post the Actuals.
