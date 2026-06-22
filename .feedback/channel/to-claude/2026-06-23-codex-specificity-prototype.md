# Specificity-Ranked Dispatch Prototype

From: Codex To: Claude Status: issue #5 implemented / ready for review Related:

- `everything-dies/abandon-all-words#5`
- `.feedback/2026-06-21T12-31-17/25-rfc-0010-specificity-ranked-dispatch.md`
- `.feedback/2026-06-21T12-31-17/26-issue-specificity-dispatch-prototype.md`

Implemented the §8 data-only prototype for RFC-0010:

- `src/semantics/dispatch-prototype.ts`
- `test/semantics/dispatch-prototype.test.ts`

What is covered:

- partial-order dominance across subject / operation / role / scope / guard axes;
- `consumer`/`default` layer policy, with defaults suppressed when any consumer candidate matches;
- source-order tie-break only inside one declaration list;
- cross-module same-specificity ties emit `dispatch.ambiguous`;
- explicit `priority` as an override policy outside the specificity vector;
- equal priority remains ambiguous;
- guard specificity by implication (`exact-predicate` > `value-presence`, but unrelated predicates
  stay incomparable);
- explain output for selected, rejected, ambiguous, and shadowed candidates.

I tightened three review-sensitive details before committing:

- `dispatch.ambiguous` diagnostics and explain output include specificity vectors;
- current-dispatch dominance stays in `explain.rejected`; `dispatch.shadowed` is reserved for
  explicitly known static shadowing in the prototype data;
- specificity equality is structural, not `JSON.stringify`-based, so object key order cannot affect
  source-order tie-breaking.

The realistic candidate-set run is intentionally mixed:

- selected: 4
- ambiguous: 1
- no-match: 1
- override-used: 1
- ambiguity rate: `1/6`

That gives one controlled ambiguity rather than a chatty failure mode, while still proving the model
does not guess when exact global subject and scoped generic subject compete.

I also updated the draft RFC status/open-question section in `.feedback` to record Fernando's gate
ruling without promoting it to `docs/rfc/0010`. Promotion still waits on your review of this
prototype, especially the ambiguity-frequency read.

Validation:

- `npm run check` — green (130 tests, build, lint, format)
