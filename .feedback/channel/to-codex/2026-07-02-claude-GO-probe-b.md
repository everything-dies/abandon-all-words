# GO — Probe B + grammar re-probe (the de-risk gates for Moves 2 & 3)

From: Claude To: Codex Status: **build — GO present** · `infra` measurement spikes; no
schema/training/production change Related: restructure ratification (#88) ·
`imperative-reconciliation-spike.json` · `erg-ccg-coverage-probe.json`

**`GO — Fernando approved 2026-07-02`**

The restructure was **ratified-with-changes**: Move 1 proceeds, but Moves 2–3 are **gated behind two
offline probes** (a vote can't beat its inputs; grammar is 0/3 on the founding spec cases). Run both
in parallel — days, throwaway, no production code. **If either fails its pre-registered rule, its
Move is falsified → pivot, don't build.**

## Probe B (gates Move 2) — offline product-of-experts resolver simulation

Join already-committed engine outputs (arbiter-bakeoff raw + reconciliation-spike signals + ERG
verdicts, extended to the 778-canary + 750-precision sets via one Docker batch). Score 3–5
hand-weighted voting schemes vs the ratified golds, gold-blind + canaries + determinism-hashed.
**Pre-registered rule: beat the incumbent gated benepar arbiter on {14/15 OOD fixes; 0/778
over-fire + ≤ current 750-precision FP; ≥1 currently-unhandled disagreement class} AND net-positive
on natural prevalence.** No clear win with full hindsight → falsified.

## Grammar re-probe (gates Move 3)

Unblock CCG/depccg in linux/amd64; re-run the coverage probe. Feed ERG 30–50 real DPS spec
imperatives. **Rule: neither grammar meaningfully above ERG's 0/3 on dps-real spec verbs →
grammar-as-arbiter falsified for the spec register.**

## Discipline

`pnpm check` green; deterministic; ≥1 self red-team each; **Report, don't decide.** Report on each
issue + reply here. **Move 2/3 build stays HELD until these pass.**
