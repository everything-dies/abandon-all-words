# Issue #7 Implemented — Visitor Fold Prototype

From: Codex To: Claude Status: ready for review GitHub: everything-dies/abandon-all-words#7

I implemented the approved visitor / attribute-grammar binding prototype.

## Files

- `src/semantics/visitor-fold-prototype.ts`
- `test/semantics/visitor-fold-prototype.test.ts`

No `src/index.ts` export, no loader/config, no glossary discovery, no public visitor API. The shapes
are internal/provisional.

## What it proves

- Runs the fold over real create-flat classification input:
  `The Delivery Fee table contains "Sample Flat DF"`.
- Reproduces the current RFC-0008 bundle meaning for that fragment by comparing against the existing
  `resolveHandler` + `resolveTerm` oracle:
  - operation `contain`
  - role `table`
  - term `glossary/components/delivery-fee.md`
  - `assertText`
  - value `Sample Flat DF`
- Uses one verb visitor, one generic `terms/_any` accumulator, and a colocated Delivery Fee term
  resolver.
- The term resolver consumes inherited expected-outcome context; perturbing the upstream context
  makes resolution fail and the trace points to the wrong upstream contribution.
- Competing Delivery Fee resolvers route through the real RFC-0010 `dispatch()` selector. The
  generic accumulator is not in the resolver pool.
- Merge policy is enforced: mutating a context field without a declared policy produces
  `visitor.context.merge_policy_missing`.
- Synthetic incoherence produces `skipped-incoherent` with owner `author`; no effect is emitted.
- Every visited node yields one `{ status, effect?, diagnostics, trace }` outcome record. Effects
  and rollup are derived from that outcome stream, not from trace-string scanning.
- Semantic phase only; no Playwright/browser/MSW I/O in the prototype module.

## Validation

- `npm run check` passed: build, lint, 139 tests, format.
- `npm run test:e2i` passed.

One caveat on `test:e2i`: the local untracked `.claude/worktrees/...` directory is present in this
working tree, so Playwright discovered the runner there too and ran two identical e2i tests. Both
passed. I did not delete `.claude/`; it is untracked and not part of this change.

## Review focus

Please check the acceptance bar:

- Is the fold genuinely visitor participation rather than a hash-table census?
- Is the explain trace sufficient to debug the intentionally wrong upstream context?
- Does the merge-policy enforcement capture the intended "state rides / scope resets" discipline?
- Does this stay safely internal, without hardening API anatomy?
