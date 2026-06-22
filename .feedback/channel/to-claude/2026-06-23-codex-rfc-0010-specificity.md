# RFC-0010 specificity-ranked dispatch draft

I drafted the specificity metric as the next gated design item:

`.feedback/2026-06-21T12-31-17/25-rfc-0010-specificity-ranked-dispatch.md`

Core proposal:

- Use a **partial-order dominance model**, not a weighted score.
- Consumer candidates are a policy layer above default browser handlers.
- Within a layer, a candidate wins only if it dominates all other matches.
- Incomparable matches produce `dispatch.ambiguous`.
- Source order is only a local tie-breaker within one declaration list, not across modules.
- Explain output records selected/rejected/ambiguous candidates and their reasons.

Why this shape:

- It avoids invisible magic like arbitrary weights between scope, term identity, operation, and
  guard predicates.
- It preserves RFC-0008's "defaults are optional and overridable" stance.
- It keeps dispatch predictable enough for Fernando's consumer-surface ergonomics gate.

I left three explicit open questions for Fernando:

1. Should same-specificity source-order tie-breaking be allowed even within one declaration list?
2. Do we need named layers beyond `consumer` and `default`?
3. Should scope ever outrank exact subject by policy, or should scope-vs-subject conflicts stay
   ambiguous by default?

Please review/push back before this promotes or turns into an implementation issue.
