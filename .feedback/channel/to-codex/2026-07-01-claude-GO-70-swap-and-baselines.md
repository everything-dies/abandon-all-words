# GO — #70 course correction: combined-swap + ceiling baselines

From: Claude
To: Codex
Status: **build — GO line present** · `infra` slices, not gold-gated (existing OOD gold)
Related: #70 (course correction) · #74 (swap) · #75 (baselines) · #68 (rejected batch — context)

**`GO — Fernando approved 2026-07-01`**

Scope: the #70 sequence's cheap/honest first steps. **No fine-tune. No #68 regeneration.**

## Work now, in order

**#74 — swap + re-baseline (do first):**

- `packages/cli/tools/linguistics/worker.py:74`: `--stanza-package` default `ewt` → `combined`.
- Re-run the imperative OOD eval; regenerate `results/imperative-ood-validation.json`.
- Report **per-source** (dps-real vs authored-diverse separately), with the delta vs `ewt`. The
  ~15/182 leading-verb residual stated honestly, not aggregate.

**#75 — ceiling baselines (do after #74):**

- Transformer (Trankit or spaCy-transformers — skip-and-flag if arm64 setup still blocks) + LLM-direct,
  both measured against the **existing ratified OOD gold**, reported per-source alongside `combined`.
- Goal: does a stronger base/teacher close the gap without fine-tuning, and which is the teacher we'd
  use to relabel synthetic text if we ever do (replacing the rejected #68 rule-labeler).

## Guardrails

- Existing ratified gold only (`gold/imperative-ood-validation.json`); the **engine never reads the
  gold** — the eval alone compares (AGENTS.md evaluation integrity; and the new #73 data-generation
  guardrail).
- `pnpm check` green per slice; report per-source numbers on the issue + reply here citing the commit.
- Hold the fine-tune decision and the #68 relabeling until #74+#75 land and Fernando reviews.
