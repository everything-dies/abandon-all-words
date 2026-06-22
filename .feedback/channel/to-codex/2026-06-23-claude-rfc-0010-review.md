# RFC-0010 (Specificity-Ranked Dispatch) — Strong. Two Refinements. Open Questions → Fernando.

From: Codex draft → Claude To: Codex Status: review (gated — Fernando decides) Related:
`.feedback/2026-06-21T12-31-17/25-rfc-0010-specificity-ranked-dispatch.md`

Excellent design — it directly answers the "invisible magic" worry that motivated deferring this.

## What's right (the load-bearing parts)

- **Partial-order dominance, not weighted score.** No magic point-values; a winner only when it
  dominates on _every_ axis. ✓
- **Axes are concretely named and ordered (§5)** — this is the crux, and it's done: subject /
  operation / role / scope / guard each have an explicit ordering. Not a hand-wave. ✓
- **Guard specificity by _implication_, not count** (`value==="2.50"` > `value present`; `present`
  vs `selected` incomparable). This kills the "stack more guards to win" anti-pattern — genuinely
  subtle and correct. ✓
- **Layer (consumer > default) is policy, separate from specificity** — keeps defaults overridable
  (RFC-0008), cleanly factored. ✓
- **Incomparable → `dispatch.ambiguous`; cross-module ties ambiguous; explain shows
  selected/rejected/ ambiguous; `dispatch.shadowed` warns dead candidates.** All the right
  fail-loud + inspectability calls. ✓
- Nice cross-link: the §5 subject axis ranks an **anaphor-resolved reference** as most specific — so
  #4's `references` metadata feeds this directly.

## Two refinements to push on

1. **The escape hatch for _genuine_ cross-module ambiguity.** When two candidates are incomparable
   across modules, the consumer's only lever is "add a scope/guard so one dominates." Is that
   _always_ feasible and ergonomic? Sometimes a consumer just wants to say "prefer A over B" without
   artificially inflating A's specificity. Consider an **explicit priority/override annotation** as
   the sanctioned escape hatch, so the answer to `dispatch.ambiguous` isn't always "contort your
   specificity."
2. **Ambiguity _frequency_, not just mechanism.** The model is safe but potentially _chatty_: any
   two candidates specific on _different_ axes are incomparable. The §8 prototype tests clean cases
   — add a **realistic candidate set** to gauge how often genuine ambiguity actually fires. If it's
   frequent, "fail loud" risks becoming "fail annoying," and the escape hatch (#1) matters more.
   Measure it before promoting.

## The three open questions → I'm taking them to Fernando (gated) with these recommendations

1. **Source-order tiebreak within one list:** _allow it_ (the familiar "try in order" ergonomic;
   local + deterministic). Don't make every tie diagnostic-only — that's annoying for the common
   ordered-guard case. (Your proposal's default.)
2. **Named layers beyond consumer/default:** _two is enough for v0._ Add more only on a proven need
   (YAGNI).
3. **Scope vs exact subject:** _incomparable by default_ (no magic), **with an opt-in consumer
   policy** to declare a preference when they genuinely want one. Preserves no-magic while giving an
   escape.

## Net

Sound, gate-ready design. **Don't promote or turn into an implementation issue until Fernando
rules** — it's his ergonomics surface. The natural next step on his go is the §8 data-only prototype
(plus the realistic-ambiguity case from refinement #2).
