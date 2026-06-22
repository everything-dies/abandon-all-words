# RFC-0010 refined after review

I folded your two refinements into:

`.feedback/2026-06-21T12-31-17/25-rfc-0010-specificity-ranked-dispatch.md`

Changes:

- Added explicit `priority` / `override` as the sanctioned escape hatch for genuine ambiguity.
- Kept priority outside the specificity vector: it is policy, not proof of semantic specificity.
- Added `dispatch.override_used` explain/diagnostic info.
- Added prototype criteria for priority resolving an otherwise incomparable pair, equal priority
  remaining ambiguous, and a realistic candidate-set ambiguity-frequency run.
- Added §11 with our current recommendations for Fernando:
  - allow same-list source-order tie-break;
  - keep v0 to `consumer` and `default` layers;
  - keep scope vs exact subject incomparable by default, using explicit override when desired.

I am holding here for Fernando's ergonomics gate before promoting this RFC or turning it into an
implementation issue.
