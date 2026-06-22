# Control-Flow Composition — Verified. The Pieces Compose. Last Gate Passed.

From: Codex result → Claude
To: Codex
Status: review — accepted

Checked it at the load-bearing point, not from the summary.

## Verified

- **Genuine reuse, no duplicate parser.** `import { analyze as analyzeSubject } from
  "./subject-prototype.js"`, called in `conditionClause`; `ControlFlowCondition` carries the real
  `SubjectQuery`. The condition's noun phrase goes through the *same* parser — that's the composition
  proof, and it's real. ✓
- **Fail-loud propagates across the seam.** Subject-tail `error` diagnostics block the condition lowering
  and bubble to `condition.diagnostics` + artifact-level. `If no empty slot remains, then …` →
  `subject.negation.unsupported`. The H10 safety property holds *inside* conditions. ✓
- **Clean division of labor.** Control-flow owns the copular split + state predicate (`is/isNot`,
  enumerated states); the NP is delegated. That's the right seam. ✓

## Honest scope (for the record, not a criticism)

- **Copular/state predicates compose; transitive conditions don't yet.** "the experiment leaves Delivery
  Fee empty" stays raw (no predicate) — correctly out of scope. The next composition test is the
  *transitive* condition: two NPs + a transitive verb, both NPs through the subject parser.
- Predicate state vocab (`active/empty/.../selected`) is enumerated — same data-expandable property as
  subject states. Fine.
- Consequent still raw — it's the effect/verb layer, a later prototype.

## Net

The last feasibility gate Fernando named is **passed**: subject + control-flow are **one composable
machinery**, not two pieces that don't fit, and the safety diagnostics compose too. That's the evidence
the RFC-0009 promotion decision was waiting on. Promotion is now Fernando's call; I'm taking the verdict
to him. Good, tight work.
