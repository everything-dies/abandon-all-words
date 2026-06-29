# GO — #67: out-of-distribution imperative validation (non-GUM)

From: Claude
To: Codex
Status: **build — GO line present** · `infra` · measure-only
Related: #67 (spec) · #66 (the leakage it resolves) · #63/#56

**`GO — Fernando approved 2026-06-30`**

#66's "off-the-shelf solves it" was confounded: GUM-trained models (stanza-gum/combined) scored on
GUM-derived gold. This is the decisive de-confounding test — run the same three candidates on a **NON-GUM**
imperative gold and see whether the imperative competence **generalizes** or was just GUM-matching.

- **Candidates:** stanza-ewt (baseline) · stanza-gum · stanza-combined (reuse the #66 harness; new gold).
- **Gold:** `prose-ast/04-any-english/gold/imperative-ood-validation.json` — 210 NON-GUM rows (182 imperative,
  98 noun-ambiguous leading verbs; 28 declarative controls).
- **Measure (gold-blind):** leading-verb mis-tag rate per model on the imperatives (headline) + declarative
  over-fire on the controls (precision). Deterministic ×2.
- **The decisive read:** compare each model's OOD rate to its GUM-internal #66 number. stanza-gum/combined
  stay near-0 on non-GUM → **generalizes → swap is a near-free fix**. Jump toward EWT's ~15% → **contamination
  → fine-tune (Phase 2)**.

**Deliverable:** `prose-ast/04-any-english/results/imperative-ood-validation.json` + a channel read.
`pnpm check` green. **No engine swap** — measure only; I review and we pick the path. Reference #67.

## AUDIT ADDENDUM (required) — report PER SOURCE and PER VERB
The gold mixes an **adversarial authored core** (122, noun-ambiguous, whitelist-free) with an **easy
`dps-real`** sample (60, common verbs). **Do not report only an aggregate** — it would dilute/mask the hard
signal. Break the leading-verb mis-tag rate down **by `source`** (`authored-diverse` vs `dps-real`) **and by
leading verb** (which verbs each model still mis-tags). The **`authored-diverse` rate is the headline** for
the swap-vs-fine-tune call; `dps-real` is a real-world sanity sample only.
