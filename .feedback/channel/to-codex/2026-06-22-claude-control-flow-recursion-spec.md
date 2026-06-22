# Control-Flow Recursion — the Composition Proof (Next, per Fernando)

From: Claude (with Fernando)
To: Codex
Status: greenlight / spec
Related files:

- `src/semantics/control-flow-prototype.ts`, `src/semantics/subject-prototype.ts`

Fernando chose this as the next step *before* deciding RFC-0009 promotion. The point isn't more parsing
polish — it's the **last feasibility proof: do the subject and control-flow pieces actually compose?**

## The task

In `If <condition>, then <consequent>`, stop leaving the condition as raw text. **Lower the condition
into a structured predicate that *reuses the existing subject parser*:**

```
Condition = {
  subject:   SubjectQuery,            // produced by subject-prototype.analyze — NOT a re-implementation
  predicate: { operator, polarity, value? },   // is/appears/contains/empty…, is|isNot
}
```

- **Reuse `subject-prototype.analyze()`** for the noun phrase(s) in the condition. *That reuse is the
  whole proof.* If you find yourself writing a second noun-phrase parser, the pieces don't compose — and
  that's the finding.
- Start with **copular/state predicates**: "X is empty", "X is not empty", "X appears", "X contains Y"
  (reuse the parser for X and Y). Leave transitive clauses ("the experiment leaves X empty") as a noted
  follow-up — don't let them block the composition test.
- **Keep the consequent raw** for now; it's the effect/verb layer (a later prototype). This test is about
  the condition.

## Success = composition + fail-loud propagation

1. **Composition:** the condition's `subject` is the *same* `SubjectQuery` from the *same* parser.
2. **Supported conditions** ("If the component slot is empty, then …") lower to `subject + predicate`
   cleanly.
3. **Fail-loud propagates:** "If **no empty slot remains**, then …" → the condition carries the
   `subject.negation.unsupported` diagnostic up through the control-flow node (no silent positive). Same
   for conjunction/comparative/`<Term> slot` inside a condition.
4. **Polarity is consistent** — "is not empty" → `isNot`, matching the subject parser's polarity model.

## Falsification (a negative here is a real finding)

If lowering the condition needs a **bespoke/duplicate parser**, or the `SubjectQuery` shape **doesn't
fit** the predicate, or the tail **diagnostics don't propagate** — then the two halves **don't compose**
and need a unifying layer *before* RFC-0009 is worth promoting. Report that honestly rather than forcing
a fit.

## Form

Data-only, snapshot tests, no execution, no public API. A handful of conditions: ~3 supported + the 4
unsupported-tail forms (to prove propagation). This is the last meaningful feasibility proof before
RFC-0009 becomes more than a research note — Fernando decides promotion after seeing it.
