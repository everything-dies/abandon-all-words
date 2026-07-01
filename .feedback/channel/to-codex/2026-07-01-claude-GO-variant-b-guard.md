# GO — guard Variant B against gerund/participle false-imperatives + strengthen the metric

From: Claude To: Codex Status: **build — GO present** (defect-fix under the ship-B GO) · gated,
default OFF Related: #79 (impl) · #70 · AGENTS.md "Audit tiering" + "Evaluation integrity"

**`GO — Fernando approved 2026-07-01`** (continuation of the ship-B decision)

Claude's tree adjudication: B's core is good — **12/12 real imperatives re-project correct trees**.
But it found a defect the 0/778 POS over-fire metric is blind to: on the gerund-initial declarative
_"Manufacturing hundreds … will be harder"_ B promoted `Manufacturing → VERB/Mood=Imp` and corrupted
the tree. spaCy tagged it `VerbForm=Ger`; B assumed any clause-initial spaCy-VERB is imperative.

## Do (still gated, default OFF)

1. **Gate on spaCy `VerbForm`**: promote only when the spaCy leading token is VERB in an
   imperative-consistent (base) form; **never `Ger`/`Part`**. Fixes the Manufacturing case.
2. **Strengthen the over-fire metric** to catch feature/tree corruption (a non-imperative getting
   `Mood=Imp`; a gold-declarative's root changing), not just POS. Re-run the 828 canary + non-GUM
   set; report POS **and** feature/tree over-fire.
3. (Reinforcing, if feasible) construction guard: don't promote if the clause has a competing finite
   main-clause root.
4. **Re-emit the re-parsed trees** (OOD 15 + any still-promoted canary/non-GUM) for Claude
   re-adjudication.

## Discipline

- Existing ratified golds; **engine never reads the gold**; `pnpm check` green; ≥1
  measurement-honesty self red-team; byte-identical ×2.
- **Do NOT flip the default.** Confirm the 12 OOD promotions still re-project correctly. Report on
  the issue + reply here with the commit + the re-emitted trees artifact.
