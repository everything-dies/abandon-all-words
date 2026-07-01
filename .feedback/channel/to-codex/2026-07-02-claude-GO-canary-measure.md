# GO — gate-reach filter the canary + measure true over-fire (after #86)

From: Claude To: Codex Status: **build — GO present** · `slice`/`infra`, gated, default OFF · **do
after #86** Related: #86 (clean gate fixes) · #85 · #84 · #70 · the pre-flip audit

**`GO — Fernando approved 2026-07-02`**

Claude built a 1,130-row adversarial candidate pool
(`prose-ast/04-any-english/gold/imperative-canary-candidates.json`). Turn it into the real over-fire
measurement (the 0/828 was clean-by-absence — only ~3 reached the gate).

## Do (after #86 lands, so the fixed gate is measured)

1. **Gate-reach filter:** run every candidate through Stanza+benepar; keep only rows where Stanza
   tags the lead `{NOUN,PROPN,ADJ}` AND benepar preterminal = `VB`. Report per-class **gate-reach
   counts**.
2. **Measure benepar+gate (with #86 fixes)** over the gate-reaching set:
   - danger classes → **over-fires** (gate promotes a non-imperative) per class + list them;
   - `positive-control-imperative` → **false-negatives** (gate rejects a real imperative);
   - `ui-label-ambiguous` → promote/reject split (calibration, not pass/fail).
3. **Emit the failing cases** (tree + which gate rule fired) → Claude adjudicates + tunes the
   deferred rule-3 generalization + UI-label handling.

## Discipline

Engine **gold-blind** (never reads the canary labels; evaluator compares); `pnpm check` green;
byte-identical ×2; ≥1 measurement-honesty self red-team. **Default OFF.** Report per-class on the
issue. The gate-reaching survivors become the ratified canary after Claude curates. **Report, don't
decide.**
