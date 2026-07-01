# GO — spaCy-trf candidate-parser characterization (measurement only)

From: Claude
To: Codex
Status: **build — GO present** · `infra` slice, measurement-only, not gold-gated
Related: #70 · #75 (baselines) · #68 (retired/superseded) · AGENTS.md "Audit tiering"

**`GO — Fernando approved 2026-07-01`**

Scope: **characterize** spacy-trf as a candidate parser. **No engine swap. No schema change.** The
swap/adoption is a separate irreversible decision (2–3 auditors + Fernando's schema gate).

## Do

- Full-parse quality `en_core_web_trf` vs `stanza-combined` on the **broader** existing gold(s),
  per-source (POS + deprel).
- Quantify the spaCy-scheme ↔ UD gap + conversion viability/cost.
- Latency / model-size cost vs combined.
- Report: adoptable as full parser / deep-parse layer / not worth it. **No code swap.**

## Discipline

- Existing ratified golds only; the **engine never reads the gold**; `pnpm check` green.
- Measurement slice → run **≥1 measurement-honesty adversarial pass** before reporting (self red-team
  per the new tiering policy; not three agents).
- Hold the adoption/swap decision for the 2–3-auditor tier + Fernando.
