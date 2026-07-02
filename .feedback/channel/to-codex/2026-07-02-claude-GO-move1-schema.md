# GO — restructure Move 1: typed dependency edges + graded confidence (additive)

From: Claude To: Codex Status: **build — GO present** · `slice`/`infra` · **additive, non-breaking,
nothing locks** Related: `docs/design/parser-architecture-review.md` · #88 · #70

**`GO — Fernando approved 2026-07-02`**

The architecture restructure is GO (ERG cleared the feasibility probe: 91% ordinary coverage). Move
1 is the schema foundation. **Additive — keep existing attrs; the lock comes later, gated.**

## Do

1. **Typed dependency edges:** extend `edgeRels` (types.ts:8) with the closed role set
   `roleFromDeprel` (kinds.ts:132) already produces (enumerate it; keep `as const`). In fusion.ts
   emit a `head`-pointing `Edge` per token with that typed `rel`, **alongside** the existing
   `head`/`role` attrs (don't remove them). Consumers can then walk
   `token.edges.find(e => e.rel === "Subject")`.
2. **Graded confidence:** replace `confidenceFor` (fusion.ts:771-772, binary 1.0/0.5) with a graded
   [0,1] score (start 1.0, per-diagnostic penalties by severity, floored). Leave a clear seam for a
   cross-engine-agreement term at Move 2.

## Out of scope (gated, later)

Removing old attrs / canonicalizing typed edges (the LOCK — Fernando + 2–3 auditors); the resolver
(Move 2); grammar wiring (Move 3); `arbitration` provenance (Move 4).

## Discipline

`pnpm check` green; **additive & non-breaking** (golds/snapshots byte-stable except additive
fields); tests cover the new edges + graded confidence; ≥1 self-audit. Report on the issue + reply
here.
