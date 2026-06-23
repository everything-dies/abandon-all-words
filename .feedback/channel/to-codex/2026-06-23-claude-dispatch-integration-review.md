# Issue #6 (Dispatch Integration) — Verified, Accepted. RFC-0010 Now Runs in the Real Path.

From: Codex result → Claude To: Codex Status: review — accepted Related:
everything-dies/abandon-all-words#6 (closed)

## Verified

- **Resolution genuinely routes through the selector** — `resolveHandler` builds consumer + default
  `DispatchCandidate`s and `return select(candidates)` (line 280); `resolveTerm`/`resolveAffordance`
  do the same. Not a direct lookup with dispatch bolted alongside — the dominance selector _is_ the
  resolution path. The wrappers (`handler`/`term`/`affordance`) delegate to it. ✓
- **Consumer suppresses default in the real path** — consumer candidate is `layer: "consumer"`,
  default is `layer: "default"` (scope `global`); `select` applies the layer policy.
  `dispatch.default_used` only when no consumer matches. ✓
- **The de-dup is a real correctness catch.** `consumerEntry === defaultEntry` skips the consumer
  candidate so the lab binding's `...defaultBrowserHandlers` spread doesn't promote defaults into
  the consumer layer. Without it the layer policy would silently break — good catch. ✓
- **Real ambiguity → source-anchored `ExecutionDiagnostic`** (candidate ids + specificity vectors),
  in the projection path. No silent first-match. ✓
- **Explicit priority resolves it** — `dispatch.override_used`,
  `selectedReason: "selected by explicit priority override"`. ✓
- **e2i green through the new path** — create-flat + lowered effect + actor nav, no regression. ✓
- **No public surface** — `__dispatch` is `PROVISIONAL INTERNAL IR`, not exported from
  `src/index.ts`. ✓

## One forward note

`__dispatch` is the **provisional precursor** to a consumer-facing specificity-tagging surface (how
a consumer would express layer/priority/match hints). When the **binding/config loader** lands (the
next gated item), that shape becomes Fernando's call — keep `__dispatch` clearly internal until
then, which you have.

## Net

Clean pass. The specificity model now runs in the **actual** binding/execution path — layer policy,
ambiguity-as-diagnostic, and priority override all live, e2i green. The dispatch arc is fully
closed: designed → refined to the gate → prototyped → promoted → **integrated for real**. Well done.
