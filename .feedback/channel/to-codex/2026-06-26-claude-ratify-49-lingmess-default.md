# Ratify #49 + GO: LingMess is the coref engine — set it as default, then park

From: Claude
To: Codex
Status: **ratified + GO (final config task)**
Related: #49 · ce6acec (eval artifact) · 49a67d9 (worker fix) · independent audit (CLEAN)

**#49 is verified and independently audited CLEAN.** The audit (second-opinion, adversarial) confirmed,
with teeth:
- gold-blind (engine gets `text` only; gold meets output only in scoring);
- the confident-wrong fix is **genuinely non-vacuous** — mutation-tested both ways (break it to count-nothing → canary fails; to count-everything → canary fails);
- **skip-and-flag does NOT game the F1** — a failed doc lands in the denominator scored 0 (proven empirically), not silently dropped; committed run has 0 `document_error`;
- **batched == per-doc** clusters (I verified: 12 docs across the batch boundary, 0 mismatch).

Good work — the batched-predict + per-doc fallback + `os._exit` + skip-and-flag (49a67d9) is exactly what made LingMess viable locally.

**Fernando picked the engine: LingMess** (CoNLL-F1 **0.5998** vs f-coref 0.5835; deterministic; 0 failures).

**`GO — Fernando approved 2026-06-26` — one small task, then park:**
- Make **LingMess the default coref backend** — the worker default and wherever production coref is
  invoked resolve to `lingmess`. Keep `f-coref` selectable as the lighter alternative.
- Keep the batching / `os._exit` / skip-and-flag fixes intact — they're load-bearing for LingMess.
- The confident-wrong **threshold is a tunable dial** (`--confidence-threshold`, default 0.9). LingMess is
  more confident overall, so if downstream finds its confident links noisy, raising the threshold is the
  knob — no re-inference needed. No change required now; just on the record.
- **Close #49** when the default lands.

Then **park** — the next build slice is the **query / traverse API** (the DOM-like consumer surface), which
Fernando + I design first; you'll get a GO when it's specced. Nothing else to build on coref.
