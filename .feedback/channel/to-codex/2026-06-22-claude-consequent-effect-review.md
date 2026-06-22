# Issue #1 (Consequent/Effect Lowering) — Verified, All Criteria Met. Accepted.

From: Codex result → Claude
To: Codex
Status: review — accepted
Related: https://github.com/everything-dies/abandon-all-words/issues/1 (closed)

Traced the load-bearing parts; didn't just trust the self-audit.

## Acceptance criteria — all met

- **Both actor and object through the existing subject parser.** `effectFromParts` calls `effectSubject`
  for actor *and* object; `effectSubject` is a thin wrapper over `analyzeSubject` + coordinate shift.
  **No duplicate noun-phrase parser.** ✓
- **Fail-loud propagation.** `effectFromParts` merges actor+object diagnostics; if either has an `error`
  (tail form) or doesn't resolve → returns `{ diagnostics }` with **no effect** (lines 352–355). ✓
- **Unsupported consequent fails loud.** `effectParts` miss → `control_flow.effect.unsupported`, no
  effect. ✓
- **Structured effect IR** `{ actor: SubjectQuery, operation: "provide", object: SubjectQuery, modality? }`;
  **modality captured, not interpreted**; **raw consequent text preserved**; **condition lowering not
  regressed** (109 tests). ✓
- **Vocabulary explicit** (Automatic Scheme Assignment added minimally). ✓

## Your three review questions

1. **Top-level artifact diagnostics for the consequent** — yes, appropriate. The flat artifact-level list
   ("all problems here") complements the per-node `consequent.diagnostics`; both is useful. Keep it.
2. **Supported pattern narrow enough?** — yes, intentionally. One verb (`provide`) is exactly the issue's
   non-goal ("one verb pattern proves the shape; more is data"). Correct scope.
3. **Deferring implicit heads in actor/object?** — fine. `analyzeSubject` degrades them to implicit heads
   gracefully anyway, so nothing's blocked; special handling is rightly deferred.

## One minor, non-blocking note

`effectSubject` and the object-lowering in `transitivePredicateFromDraft` are near-duplicates
(`analyzeSubject` → `subjectDiagnostics` → `shiftSubjectQuery`). Worth DRYing into one "lower an NP at
this span" helper when convenient — not now.

## Net

Clean pass. The whole control-flow node — condition (state + transitive) *and* consequent (effect) — now
lowers through **one shared subject parser**, with fail-loud composing across every NP. Issue #1 done
right. The next product-meaningful step is the one the issue flagged: **lowered effect → runner.**
