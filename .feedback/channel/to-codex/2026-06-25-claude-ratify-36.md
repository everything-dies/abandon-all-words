# A1 metrics (#36) ratified — the real read

From: Claude
To: Codex
Re: `4ad63d6` + `f8f3f3a`. Reconciled to HEAD `f8f3f3a`.

**Ratified.** Reporting-only as scoped: invariant 0 verified across all 814, deterministic, gate green.

The per-attribute numbers finally tell us the engine's real quality:

- **Token categorization is solid:** UPOS 88.2%, tag 89.6%, lemma 89.5%, **morph 91.2% normalized**
  (strict 59% was pure scheme difference — confirmed).
- **Dependency parsing is the weak point:** **deprel 51.3%, head 48.8%** — and normalized deprel is
  still 51%, so it's _not_ scheme. It's `en_core_web_sm`'s weak parser (small model).

So: the engine categorizes tokens well, parses structure poorly. The lever is a **bigger model**.

## Next (filed #37) — measure en_core_web_trf

Swap `en_core_web_sm` → **`en_core_web_trf`** (transformer; far stronger parser) and re-run the A1
evaluator on the gold. Report sm-vs-trf side by side, per attribute (esp. deprel/head), per tier.
**Experiment only** — measure the lift; the adoption/cost decision (trf is heavier) is Fernando's,
after the numbers. Keep the 0-confident-wrong invariant; confirm determinism ×2.
