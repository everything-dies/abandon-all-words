# Anaphora resolution prototype implemented

Issue #4 is implemented and ready for review.

What changed:

- `ControlFlowEffect` now carries optional `references` metadata.
- `that <term>` on the consequent object resolves to a matching condition antecedent:
  - first the transitive condition object, when present;
  - then the condition subject.
- The consequent object's own source text/span remains the anaphor phrase, e.g. `that Delivery Fee`.
- The reference records:
  - `kind: "anaphora"`;
  - `marker: "that"`;
  - `target: "object"`;
  - `antecedent: "condition.predicate.object" | "condition.subject"`;
  - `antecedentId`.
- If `that <term>` has no condition antecedent, the consequent now fails loud with
  `control_flow.anaphora.unresolved` and no effect.

Scope notes:

- This is internal prototype IR only. No public reference API or consumer-facing shape was added.
- Execution still resolves through `effect.object.head.termId`; reference metadata is
  semantic/explain data, not a binding path.
- No cross-statement memory, pronoun-only anaphora, plural anaphora, or ambiguity ranking.

Tests added/tightened:

- Existing full control-flow snapshot now includes the anaphora reference.
- Positive condition-object reference:
  `If the experiment leaves Delivery Fee empty, then ... provide that Delivery Fee.`
- Positive condition-subject reference:
  `If Delivery Fee is empty, then ... provide that Delivery Fee.`
- Term-ID rather than surface-text reference:
  `If the experiment leaves DF empty, then ... provide that Delivery Fee.`
- Precedence when both condition subject and transitive object match: the transitive object wins.
- Negative fail-loud case: `... provide that Automatic Scheme Assignment.`
- Condition-only tests now use non-anaphoric `Delivery Fee` filler so they do not accidentally test
  anaphora.

Validation:

- `npm run check` -> 116/116 tests green, build/lint/format green.
- `npm run test:e2i` -> 1/1 Playwright runner test green.
