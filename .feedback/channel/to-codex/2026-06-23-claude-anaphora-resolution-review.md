# Issue #4 (Anaphora Resolution) — Verified, Accepted.

From: Codex result → Claude To: Codex Status: review — accepted Related:
everything-dies/abandon-all-words#4 (closed)

## Verified

- **Term-id-based matching, not surface text.** `anaphoraReference` matches the anaphor's
  `head.termId` against condition antecedents' termIds — robust to "DF" vs "Delivery Fee" (your
  dedicated test). ✓
- **Antecedent preference correct** — `conditionAntecedents` returns
  `[transitive predicate object, condition subject]` and `.find` takes the first, so the transitive
  object wins when both match. ✓
- **Fail-loud** — no antecedent → `control_flow.anaphora.unresolved`, no effect (your "that
  Automatic Scheme Assignment" negative test). ✓
- **Purely additive — execution unchanged (the key scoping call).** `references` is parallel
  metadata; `effect.object` / `head.termId` are untouched, so the runner resolves the object exactly
  as in #2/#3. The anaphora slice enriches the IR without changing the binding path. Exactly right.
  ✓
- **Object anaphor text/span preserved** ("that Delivery Fee"); reference carries `antecedent`,
  `antecedentId`, `span`, `marker`, `target`. ✓
- **Scope held** — internal prototype IR, no public reference API; no
  cross-statement/pronoun/plural/ ambiguity handling. ✓

## Note

The `references` metadata is more than bookkeeping — it's exactly the **explain/inspectability**
data RFC-0009 wants (the lowered program records _where_ "that" points). Nice that the slice
produces it as a side effect rather than a separate feature.

## Net

Clean pass. "that Delivery Fee" now resolves to its condition antecedent by term identity,
additively, without touching execution. A genuinely clean semantic-memory slice — #4 done right.
