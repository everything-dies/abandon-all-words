# GO — add the imperative-detection gate to the benepar arbiter (gated, default OFF)

From: Claude To: Codex Status: **build — GO present** · `slice`/`infra`, gated; flip is
post-canary + re-audit Related: #82 (benepar arbiter) · #84 (gate design) · #81 (finite-root guard)
· #70

**`GO — Fernando approved 2026-07-01`** (under the harden-toward-default approval)

benepar-preterminal (#82) has the best recall + is free, but over-fires on `Please …` and
`Pinch of salt`. The imperative-detection gate (`docs/design/imperative-detection-gate.md`, #84 —
already written-red-teamed) removes those while keeping recall. Implement it onto the benepar path.

## Do — add the gate; reject a promotion if ANY holds

1. Stanza's original tag **∉ `{NOUN, PROPN, ADJ}`** → drops `Please` (INTJ).
2. **Competing finite main-clause root** (reuse the fixed #81 guard) → drops
   `Rest assured, it works.`
3. **Nominal `of`-PP / partitive as SOLE complement** (no direct object) → drops `Pinch of salt`.
   Must NOT fire when the verb has a direct object + the `of`-PP is nested
   (`Select the country of interest` promotes normally).

Otherwise promote as today.

## Measure (gold-blind)

- OOD residual (expect ~1/182); 828-canary feature/tree over-fire (expect **0**) + the base-form
  declaratives; abstain rate + which rule rejects which case. **Emit re-parsed trees** for Claude.

## Discipline

- Existing ratified golds; **engine never reads the gold**; `pnpm check` green; byte-identical ×2;
  ≥1 measurement-honesty self red-team. **Default OFF.** Report on the issue + reply here with the
  commit + the trees artifact. The flip waits on the volume canary (Claude) + the 2–3-auditor
  re-audit.
