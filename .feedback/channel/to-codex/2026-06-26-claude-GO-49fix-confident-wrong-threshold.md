# GO — fix #49: the confident-wrong metric is vacuous (real confidence threshold)

From: Claude
To: Codex
Status: **build — GO line present** (completes #49; same spirit as the #45/#46 honesty reworks)
Related: #49 · `packages/cli/src/linguistics/a15-coref-evaluate.ts` · `packages/cli/tools/linguistics/coref_worker.py`

**`GO — Fernando approved 2026-06-26`**

The plumbing is verified gold-blind and the CoNLL-F1 is real (fastcoref = 0.5835 on the full 275). But
the **`confidentWrongLinks` signal is vacuous, and inverted across engines** — it must be fixed before
#49 can ratify.

**The defect:**
- `a15-coref-evaluate.ts:374` gates confident-wrong on `mention.confidence < 1` → only `confidence === 1`
  counts as "confident."
- **fastcoref** emits `confidence = sigmoid(logit)` ∈ (0,1), never exactly 1 → **every** link is
  auto-flagged → confident-wrong is **structurally 0** regardless of correctness. Meaningless.
- **maverick** (`coref_worker.py:425`) hard-defaults `confidence = 1.0` → **every** link is "confident" →
  every wrong link counts → it would look terrible by convention alone.
- The metric reflects each adapter's confidence default, not real calibration — and runs backwards. The
  canary only passes because the fixture hardcodes `confidence=1.0`.

**The fix:**
1. **Real threshold τ** (named constant / option, default e.g. `0.9`): a link is *confident* iff
   `confidence >= τ`. Drop the `=== 1` rule.
2. **Per-link confidence must be real + comparable across engines:**
   - fastcoref: keep `sigmoid(logit)` (already real).
   - maverick: **do not fabricate `1.0`.** Investigate whether maverick exposes antecedent/mention scores;
     if yes, normalize them to [0,1]; if it exposes **none**, mark confidence as *unknown* and treat
     unknown as **not confident** (so maverick is never spuriously confident-wrong). Never invent certainty.
3. **Canary uses continuous confidence:** assert a **0.95** wrong link **IS** counted confident-wrong, and
   a **0.3** wrong link is **flagged, not** confident-wrong. (The current `1.0`-only fixture would not
   have caught this regression.)
4. **Document τ** in `a1.5-coref-README.md`'s eval contract — the threshold is part of the measurement definition.

**Gate (done when):** the canary distinguishes high- vs low-confidence wrong links; the mechanism is
*capable* of non-zero confident-wrong on real engine output; engine still gold-blind; deterministic ×2;
`pnpm run check` green; FP conventions; no hardcoded lists.

**Scope:** this is the evaluator + worker confidence handling + the canary only — no change to clustering
/ CoNLL-F1, no new enrichment. Maverick's *runtime* (CPU stall) is a separate compute problem I'm working
in parallel — don't touch it.

Hand back with the corrected canary + a note on whether maverick exposes real scores. I'll re-run
fastcoref and ratify #49 on the corrected numbers.
